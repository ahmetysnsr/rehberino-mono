using MediatR;
using Rehberio.Application.Repositories;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Customers.Commands.DeleteCustomer
{
    public class DeleteCustomerCommandHandler : IRequestHandler<DeleteCustomerCommand>
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteCustomerCommandHandler(ICustomerRepository customerRepository, IUnitOfWork unitOfWork)
        {
            _customerRepository = customerRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(DeleteCustomerCommand request, CancellationToken cancellationToken)
        {
            var customer = await _customerRepository.GetById(request.CustomerId);
            if (customer == null)
                throw new Exception("Customer not found");

            _customerRepository.Delete(customer);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}
