using FluentAssertions;
using MyTimesheetPlatform.Common.Validation;

namespace MyTimesheetPlatform.Tests.Unit.Common
{
    public class EmailValidatorTests
    {
        [Theory]
        [InlineData("test@example.com")]
        [InlineData("user.name@domain.co.uk")]
        [InlineData("first.last@sub.domain.com")]
        public void IsValid_WithValidEmail_ShouldReturnTrue(string email)
        {
            // Act
            bool result = EmailValidator.IsValid(email);

            // Assert
            result.Should().BeTrue();
        }

        [Theory]
        [InlineData("")]
        [InlineData(" ")]
        [InlineData(null)]
        [InlineData("invalid-email")]
        [InlineData("@domain.com")]
        [InlineData("user@")]
        [InlineData("user@domain")]
        public void IsValid_WithInvalidEmail_ShouldReturnFalse(string? email)
        {
            // Act
            bool result = EmailValidator.IsValid(email);

            // Assert
            result.Should().BeFalse();
        }
    }
}
