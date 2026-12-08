using System.ComponentModel.DataAnnotations;

namespace backend.DTOs
{
    public class VerifySetupDTO
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Otp { get; set; } = string.Empty;
    }
}
