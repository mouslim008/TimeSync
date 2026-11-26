using FluentAssertions;
using MyTimesheetPlatform.Common.Security;

namespace MyTimesheetPlatform.Tests.Unit.Common
{
    public class PasswordValidatorTests
    {
        [Theory]
        [InlineData("Pass!123")]
        [InlineData("Valid1#Password")]
        [InlineData("Strong@2024!")]
        public void Validate_WithValidPassword_ShouldReturnTrue(string password)
        {
            // Act
            var (isValid, errorMessage) = PasswordValidator.Validate(password);

            // Assert
            isValid.Should().BeTrue();
            errorMessage.Should().BeNull();
        }

        [Fact]
        public void Validate_WithEmptyPassword_ShouldReturnError()
        {
            var (isValid, _) = PasswordValidator.Validate("");
            isValid.Should().BeFalse();
        }

        [Fact]
        public void Validate_WithShortPassword_ShouldReturnError()
        {
            var (isValid, _) = PasswordValidator.Validate("P!1a");
            isValid.Should().BeFalse();
        }

        [Fact]
        public void Validate_WithoutNumber_ShouldReturnError()
        {
            var (isValid, _) = PasswordValidator.Validate("NoNumber!");
            isValid.Should().BeFalse();
        }

        [Fact]
        public void Validate_WithoutUpper_ShouldReturnError()
        {
            var (isValid, _) = PasswordValidator.Validate("noupper1!");
            isValid.Should().BeFalse();
        }

        [Fact]
        public void Validate_WithoutLower_ShouldReturnError()
        {
            var (isValid, _) = PasswordValidator.Validate("NOLOWER1!");
            isValid.Should().BeFalse();
        }

        [Fact]
        public void Validate_WithoutSpecial_ShouldReturnError()
        {
            var (isValid, _) = PasswordValidator.Validate("NoSpecial123");
            isValid.Should().BeFalse();
        }
    }
}
