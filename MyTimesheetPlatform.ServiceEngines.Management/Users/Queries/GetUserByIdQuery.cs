using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetUserByIdQuery : BaseRequest<UserResponse>
    {
        #region Properties

        public Guid Id { get; set; }

        #endregion Properties

        #region Constructors

        public GetUserByIdQuery() { }

        public GetUserByIdQuery(Guid id) => Id = id;

        #endregion Constructors
    }

    public class GetUserByIdHandler : IRequestHandler<GetUserByIdQuery, UserResponse>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;
        private readonly IMapper mapper;

        #endregion Fields

        #region Constructors

        public GetUserByIdHandler(IUserQueryRepository userQueryRepository, IMapper mapper)
        {
            this.userQueryRepository = userQueryRepository;
            this.mapper = mapper;
        }

        #endregion Constructors

        #region Methods

        public async Task<UserResponse> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                #region Declarations

                UserResponse response = new UserResponse();

                #endregion Declarations

                #region Validations

                if (request.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (request.CallerId.IsNullOrWhiteSpace())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.CallerIdRequired;
                    return response;
                }

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    var user = await userQueryRepository.GetByIdAsync(request.Id, cancellationToken);

                    if (user.IsNotNull())
                    {
                        response = mapper.Map<UserResponse>(user);
                        response.IsSuccess = true;
                        response.IsPopulated = true;
                    }
                    else
                    {
                        response.IsSuccess = false;
                        response.WarningMessage = WarningMessages.UserNotFound;
                    }
                }

                return response;

                #endregion Operations
            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}
