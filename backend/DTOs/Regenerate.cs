using System.ComponentModel.DataAnnotations;

namespace backend.DTOs
{
    public class RegenerateRecoveryCodesDTO
    {
        public string password { get; set; } = string.Empty;

        public string Otp { get; set; } = string.Empty;
    }
}