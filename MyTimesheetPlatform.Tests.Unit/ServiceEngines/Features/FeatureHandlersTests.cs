using AutoMapper;
using FluentAssertions;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Responses;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Features
{
    public class FeatureHandlersTests
    {
        private readonly Mock<IFeatureQueryRepository> _featureQueryRepoMock;
        private readonly Mock<IFeatureCommandRepository> _featureCmdRepoMock;
        private readonly Mock<IMapper> _mapperMock;

        public FeatureHandlersTests()
        {
            _featureQueryRepoMock = new Mock<IFeatureQueryRepository>();
            _featureCmdRepoMock = new Mock<IFeatureCommandRepository>();
            _mapperMock = new Mock<IMapper>();
        }

        [Fact]
        public async Task GetAllFeatures_ShouldReturnItems()
        {
            // Range
            var handler = new GetAllFeaturesHandler(_featureQueryRepoMock.Object, _mapperMock.Object);
            var query = new GetAllFeaturesQuery { CallerId = "Test" };

            _featureQueryRepoMock.Setup(x => x.GetAllAsync(It.IsAny<CancellationToken>()))
                                .ReturnsAsync(new List<Feature> { Feature.Create("Feature1", "F1") });
            _mapperMock.Setup(x => x.Map<List<FeatureResponse>>(It.IsAny<List<Feature>>()))
                       .Returns(new List<FeatureResponse> { new FeatureResponse { Name = "Feature1" } });

            // Act
            var response = await handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            _featureQueryRepoMock.Verify(x => x.GetAllAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task CreateFeature_WhenAlreadyExists_ShouldReturnError()
        {
            // Range
            var handler = new CreateFeatureHandler(_featureCmdRepoMock.Object, _featureQueryRepoMock.Object);
            var command = new CreateFeatureCommand { Name = "Existing", Code = "ExistingCode", CallerId = "Test" };

            _featureQueryRepoMock.Setup(x => x.GetByCodeAsync("ExistingCode", It.IsAny<CancellationToken>()))
                                .ReturnsAsync(Feature.Create("Existing", "ExistingCode"));

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.FeatureCodeAlreadyInUse);
        }

        [Fact]
        public async Task DeleteFeature_WhenNotFound_ShouldReturnError()
        {
            // Range
            var id = Guid.NewGuid();
            var handler = new DeleteFeatureHandler(_featureCmdRepoMock.Object, _featureQueryRepoMock.Object);
            var command = new DeleteFeatureCommand(id) { CallerId = "Test" };

            _featureQueryRepoMock.Setup(x => x.GetByIdAsync(id, It.IsAny<CancellationToken>()))
                                .ReturnsAsync((Feature)null!);

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.FeatureNotFound);
        }
    }
}
