
using OtpNet;

namespace backend.Services
{
    public class AuthenticatorService
    {
        private const string Issuer = "SecureLogin";

        public (string Secret, string SetupKey) GenerateSetup()
        {
            byte[] secretBytes = KeyGeneration.GenerateRandomKey(20);

            string secret = Base32Encoding.ToString(secretBytes);

            return (secret, secret);
        }

        public string GenerateProvisioningUrl(string email, string secret)
        {
            string provisioningUrl =
                $"otpauth://totp/{Uri.EscapeDataString(Issuer)}:{Uri.EscapeDataString(email)}" +
                $"?secret={secret}&issuer={Uri.EscapeDataString(Issuer)}&digits=6&period=30";

            return provisioningUrl;
        }

        public bool VerifyCode(string secret, string code)
        {
            try
            {
                byte[] secretBytes = Base32Encoding.ToBytes(secret);

                var totp = new Totp(secretBytes);

                return totp.VerifyTotp(
                    code,
                    out long timeStepMatched,
                    VerificationWindow.RfcSpecifiedNetworkDelay);
            }
            catch
            {
                return false;
            }
        }
    }
}
