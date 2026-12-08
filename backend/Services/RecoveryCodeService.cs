
using System.Security.Cryptography;
using System.Text;
using backend.Models;

namespace backend.Services
{
    public class RecoveryCodeService
    {
        public List<string> GenerateRecoveryCodes()
        {
            var codes = new List<string>();

            for (int i = 0; i < 10; i++)
            {
                byte[] bytes = RandomNumberGenerator.GetBytes(6);
                string code = Convert.ToHexString(bytes);
                codes.Add(code);
            }

            return codes;
        }

        public string HashRecoveryCode(string code)
        {
            string cleanCode = code.Trim().ToUpperInvariant();

            using var sha256 = SHA256.Create();

            byte[] bytes = Encoding.UTF8.GetBytes(cleanCode);
            byte[] hash = sha256.ComputeHash(bytes);

            return Convert.ToHexString(hash);
        }

        public void SaveRecoveryCodes(User user, List<string> codes)
        {
            user.RecoveryCodeHashes = codes
                .Select(code => HashRecoveryCode(code))
                .ToList();
        }

        public bool VerifyAndConsumeRecoveryCode(
            User user,
            string enteredCode)
        {
            if (string.IsNullOrWhiteSpace(enteredCode))
            {
                return false;
            }

            if (user.RecoveryCodeHashes == null ||
                user.RecoveryCodeHashes.Count == 0)
            {
                return false;
            }

            string enteredHash = HashRecoveryCode(enteredCode);

            int index = user.RecoveryCodeHashes.FindIndex(
                hash => hash == enteredHash
            );

            if (index == -1)
            {
                return false;
            }

            user.RecoveryCodeHashes.RemoveAt(index);

            return true;
        }
    }
}
    