using backend.DTOs;
using backend.Models;
using backend.Settings;
using MongoDB.Driver;

namespace backend.Services
{
    public class AuthService
    {
        private readonly MongoDBContext _context;
        private readonly TokenService _tokenService;
        private readonly AuthenticatorService _authenticatorService;
        private readonly RecoveryCodeService _recoveryCodeService;

        public AuthService(
            MongoDBContext context,
            TokenService tokenService,
            AuthenticatorService authenticatorService,
            RecoveryCodeService recoveryCodeService)
        {
            _context = context;
            _tokenService = tokenService;
            _authenticatorService = authenticatorService;
            _recoveryCodeService = recoveryCodeService;
        }

        public async Task<(User User, string SetupKey, string ProvisioningUrl)>
            RegisterAsync(RegisterDTO request)
        {
            string email = request.Email.Trim().ToLowerInvariant();

            var existingUser = await _context.Users
                .Find(u => u.Email == email)
                .FirstOrDefaultAsync();

            if (existingUser != null)
            {
                throw new InvalidOperationException(
                    "Email is already registered.");
            }

            var setup = _authenticatorService.GenerateSetup();

            string provisioningUrl =
                _authenticatorService.GenerateProvisioningUrl(
                    email, setup.Secret);

            var user = new User
            {
                Name = request.Name.Trim(),
                Email = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(
                    request.Password),
                TotpSecret = setup.Secret,
                IsTwoFactorEnabled = false,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _context.Users.InsertOneAsync(user);

            return (user, setup.SetupKey, provisioningUrl);
        }

        public async Task<List<string>?> VerifySetupAsync(
            VerifySetupDTO request)
        {
            string email = request.Email.Trim().ToLowerInvariant();

            var user = await _context.Users
                .Find(u => u.Email == email)
                .FirstOrDefaultAsync();

            if (user == null || !user.IsActive ||
                string.IsNullOrEmpty(user.TotpSecret) ||
                user.IsTwoFactorEnabled)
            {
                return null;
            }

            bool isCodeValid = _authenticatorService.VerifyCode(
                user.TotpSecret, request.Otp);

            if (!isCodeValid)
            {
                return null;
            }

            List<string> recoveryCodes =
                _recoveryCodeService.GenerateRecoveryCodes();

            List<string> recoveryCodeHashes = recoveryCodes
                .Select(code =>
                    _recoveryCodeService.HashRecoveryCode(code))
                .ToList();

            var filter = Builders<User>.Filter
                .Eq(u => u.Id, user.Id);

            var update = Builders<User>.Update
                .Set(u => u.IsTwoFactorEnabled, true)
                .Set(u => u.RecoveryCodeHashes, recoveryCodeHashes);

            await _context.Users.UpdateOneAsync(filter, update);

            return recoveryCodes;
        }

        // Login requires a password and exactly one second factor.
        public async Task<AuthResponseDTO?> LoginAsync(LoginDTO request)
        {
            string email = request.Email.Trim().ToLowerInvariant();
            string code = request.Code.Trim();
            string otp = request.OTP.Trim();

            bool hasCode = !string.IsNullOrEmpty(code);
            bool hasOtp = !string.IsNullOrEmpty(otp);

            if (hasCode == hasOtp)
            {
                return null;
            }

            var user = await _context.Users
                .Find(u => u.Email == email)
                .FirstOrDefaultAsync();

            if (user == null || !user.IsActive ||
                !user.IsTwoFactorEnabled)
            {
                return null;
            }

            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(
                request.Password, user.PasswordHash);

            if (!isPasswordValid)
            {
                return null;
            }

            if (hasOtp)
            {
                if (string.IsNullOrEmpty(user.TotpSecret))
                {
                    return null;
                }

                bool isCodeValid = _authenticatorService.VerifyCode(
                    user.TotpSecret, otp);

                if (!isCodeValid)
                {
                    return null;
                }
            }
            else
            {
                bool isValid =
                    _recoveryCodeService.VerifyAndConsumeRecoveryCode(
                        user, code);

                if (!isValid)
                {
                    return null;
                }

                var filter = Builders<User>.Filter
                    .Eq(u => u.Id, user.Id);

                var update = Builders<User>.Update
                    .Set(u => u.RecoveryCodeHashes,
                        user.RecoveryCodeHashes);

                await _context.Users.UpdateOneAsync(filter, update);
            }

            return _tokenService.GenerateToken(user);
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _context.Users
                .Find(_ => true)
                .ToListAsync();
        }

        public async Task<List<string>> RegenerateRecoveryCodesAsync(
            string userId,
            RegenerateRecoveryCodesDTO request)
        {
            var user = await _context.Users
                .Find(u => u.Id == userId)
                .FirstOrDefaultAsync();

            if (user == null)
            {
                throw new InvalidOperationException("User not found.");
            }

            if (!user.IsActive)
            {
                throw new InvalidOperationException(
                    "Your account is inactive.");
            }

            if (!user.IsTwoFactorEnabled)
            {
                throw new InvalidOperationException(
                    "Two-factor authentication is not enabled.");
            }

            bool hasPassword =
                !string.IsNullOrEmpty(request.password);

            bool Otp =
                !string.IsNullOrEmpty(request.Otp);

            if (hasPassword == Otp)
            {
                throw new InvalidOperationException(
                    "Enter either your password or OTP.");
            }

            if (hasPassword)
            {
                bool isPasswordValid = BCrypt.Net.BCrypt.Verify(
                    request.password, user.PasswordHash);

                if (!isPasswordValid)
                {
                    throw new InvalidOperationException(
                        "Incorrect password.");
                }
            } else if (Otp)
            {
                if (string.IsNullOrEmpty(user.TotpSecret))
                {
                    throw new InvalidOperationException(
                        "OTP verification is not set up.");
                }

                bool isCodeValid = _authenticatorService.VerifyCode(
                    user.TotpSecret, request.Otp);

                if (!isCodeValid)
                {
                    throw new InvalidOperationException(
                        "Invalid OTP.");
                }
            }

            var codes = _recoveryCodeService.GenerateRecoveryCodes();

            var hashes = codes
                .Select(code =>
                    _recoveryCodeService.HashRecoveryCode(code))
                .ToList();

            var filter = Builders<User>.Filter
                .Eq(u => u.Id, userId);

            var update = Builders<User>.Update
                .Set(u => u.RecoveryCodeHashes, hashes);

            await _context.Users.UpdateOneAsync(filter, update);

            return codes;
        }
    }
}