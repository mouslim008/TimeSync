using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetUsersByCriteriaQuery : BaseRequest<ListResponse<UserResponse>>
    {
        #region Properties

        public string Criteria { get; set; } = string.Empty;

        #endregion Properties

        #region Constructors

        public GetUsersByCriteriaQuery() { }

        public GetUsersByCriteriaQuery(string criteria) => Criteria = criteria;

        #endregion Constructors
    }

    public class GetUsersByCriteriaHandler : IRequestHandler<GetUsersByCriteriaQuery, ListResponse<UserResponse>>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;
        private readonly IMapper mapper;

        #endregion Fields

        #region Constructors

        public GetUsersByCriteriaHandler(IUserQueryRepository userQueryRepository, IMapper mapper)
        {
            this.userQueryRepository = userQueryRepository;
            this.mapper = mapper;
        }

        #endregion Constructors

        #region Methods

        public async Task<ListResponse<UserResponse>> Handle(GetUsersByCriteriaQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<UserResponse>();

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

                var users = await userQueryRepository.GetByCriteriaAsync(request.Criteria, cancellationToken);

                response.Items = mapper.Map<List<UserResponse>>(users.ToList());
                response.IsSuccess = true;
                response.IsPopulated = response.Items.Count > 0;
                response.InformationMessage = InformationMessages.OperationSucceeded;

                return response;

            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}

