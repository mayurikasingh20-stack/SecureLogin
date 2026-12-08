
using backend.DTOs;
using backend.Models;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace backend.Services
{
    public class TokenService
    {
        private readonly IConfiguration _configuration;

        public TokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public AuthResponseDTO GenerateToken(User user)
        {
            string secret = _configuration["Jwt:Secret"]!;

            byte[] keyBytes = Convert.FromBase64String(secret);

            if (keyBytes.Length < 32)
            {
                throw new InvalidOperationException(
                    "JWT secret must contain at least 32 bytes."
                );
            }

            var securityKey = new SymmetricSecurityKey(keyBytes);

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id ?? ""),
                new Claim(ClaimTypes.Name, user.Name),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(
                    JwtRegisteredClaimNames.Jti,
                    Guid.NewGuid().ToString()
                )
            };

            var expiresAt = DateTime.UtcNow.AddMinutes(
                Convert.ToInt32(_configuration["Jwt:ExpiryMinutes"])
            );

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: expiresAt,
                signingCredentials: credentials
            );

            string tokenString = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return new AuthResponseDTO
            {
                Token = tokenString,
                UserId = user.Id ?? "",
                Name = user.Name,
                Email = user.Email,
                ExpiresAt = expiresAt
            };
        }
    }
}
