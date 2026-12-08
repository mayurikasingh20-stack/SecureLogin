using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService _authService;

        public AuthController(AuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("Register")]
        public async Task<IActionResult> Register(RegisterDTO request)
        {
            try
            {
                var result = await _authService.RegisterAsync(request);

                return Ok(new
                {
                    setupKey = result.SetupKey,
                    provisioningUrl = result.ProvisioningUrl
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("Login")]
        public async Task<IActionResult> Login(LoginDTO request)
        {
            var result = await _authService.LoginAsync(request);

            if (result == null)
            {
                return Unauthorized(
                    "Invalid email, password, or verification code.");
            }

            return Ok(new
            {
                token = result.Token,
                userId = result.UserId,
                name = result.Name,
                email = result.Email,
                expiresAt = result.ExpiresAt
            });
        }

        [HttpPost("VerifySetup")]
        public async Task<IActionResult> VerifySetup(
            VerifySetupDTO request)
        {
            var recoveryCodes =
                await _authService.VerifySetupAsync(request);

            if (recoveryCodes == null)
            {
                return BadRequest("Invalid authenticator code.");
            }

            return Ok(new
            {
                message = "Authenticator setup completed successfully.",
                recoveryCodes = recoveryCodes
            });
        }

        [Authorize]
        [HttpGet("GetAllUsers")]
        public async Task<IActionResult> GetAllUsersAsync()
        {
            var users = await _authService.GetAllUsersAsync();

            return Ok(users.Select(user => new
            {
                user.Id,
                user.Name,
                user.Email,
                user.IsTwoFactorEnabled,
                user.IsActive,
                user.CreatedAt
            }));
        }

        [Authorize]
        [HttpPost("RegenerateRecoveryCodes")]
        public async Task<IActionResult> RegenerateRecoveryCodes(
            [FromBody] RegenerateRecoveryCodesDTO request)
        {
            string userId =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("nameid")?.Value
                ?? User.FindFirst("sub")?.Value
                ?? "";

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("User not found.");
            }

            try
            {
                var codes = await _authService
                    .RegenerateRecoveryCodesAsync(userId, request);

                return Ok(new
                {
                    message = "Recovery codes regenerated successfully.",
                    recoveryCodes = codes
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize]
        [HttpPost("Logout")]
        public IActionResult Logout()
        {
            return Ok(
                "Logged out successfully. Remove the token from the client.");
        }
    }
}