using System.Text.RegularExpressions;
using MyTimesheetPlatform.Common.Resources.Messages;

namespace MyTimesheetPlatform.Common.Security
{
    public static partial class PasswordValidator
    {
        #region Methods

        public static (bool IsValid, string? ErrorMessage) Validate(string password)
        {
            #region Validations

            if (string.IsNullOrWhiteSpace(password))
            {
                return (false, WarningMessages.PasswordEmpty);
            }

            if (password.Length < 8)
            {
                return (false, WarningMessages.PasswordTooShort);
            }

            if (!HasNumber().IsMatch(password))
            {
                return (false, WarningMessages.PasswordNeedsDigit);
            }

            if (!HasUpper().IsMatch(password))
            {
                return (false, WarningMessages.PasswordNeedsUpper);
            }

            if (!HasLower().IsMatch(password))
            {
                return (false, WarningMessages.PasswordNeedsLower);
            }

            if (!HasSpecial().IsMatch(password))
            {
                return (false, WarningMessages.PasswordNeedsSpecial);
            }

            #endregion Validations

            return (true, null);
        }

        #endregion Methods

        #region Regex Helpers

        [GeneratedRegex("[0-9]")]
        private static partial Regex HasNumber();

        [GeneratedRegex("[A-Z]")]
        private static partial Regex HasUpper();

        [GeneratedRegex("[a-z]")]
        private static partial Regex HasLower();

        [GeneratedRegex("[!@#$%^&*(),.?\":{}|<>]")]
        private static partial Regex HasSpecial();

        #endregion Regex Helpers
    }
}
