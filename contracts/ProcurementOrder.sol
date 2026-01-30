// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Agricultural Procurement Order
/// @notice Escrow-based procurement with inspection and automated payment
contract ProcurementOrder {

    address public inspector;

    enum Status {
        Created,
        Inspected,
        Completed,
        Cancelled
    }

    struct Order {
        address buyer;
        address seller;
        string product;
        uint256 amount;
        Status status;
    }

    uint256 public orderCount;
    mapping(uint256 => Order) public orders;

    event OrderCreated(uint256 indexed id, address buyer, address seller);
    event OrderInspected(uint256 indexed id, address inspector);
    event OrderCompleted(uint256 indexed id);
    event OrderCancelled(uint256 indexed id);

    modifier onlyInspector() {
        require(msg.sender == inspector, "Not inspector");
        _;
    }

    constructor(address _inspector) {
        inspector = _inspector;
    }

    function createOrder(address seller, string calldata product)
        external
        payable
    {
        require(msg.value > 0, "Payment required");
        require(seller != address(0), "Invalid seller");

        orderCount++;

        orders[orderCount] = Order(
            msg.sender,
            seller,
            product,
            msg.value,
            Status.Created
        );

        emit OrderCreated(orderCount, msg.sender, seller);
    }

    function inspectOrder(uint256 id) external onlyInspector {
        require(orders[id].status == Status.Created, "Invalid state");
        orders[id].status = Status.Inspected;
        emit OrderInspected(id, msg.sender);
    }

    function confirmDelivery(uint256 id) external {
        Order storage o = orders[id];
        require(msg.sender == o.buyer, "Only buyer");
        require(o.status == Status.Inspected, "Not inspected");

        o.status = Status.Completed;
        payable(o.seller).transfer(o.amount);

        emit OrderCompleted(id);
    }

    function cancelOrder(uint256 id) external {
        Order storage o = orders[id];
        require(msg.sender == o.buyer, "Only buyer");
        require(o.status == Status.Created, "Cannot cancel");

        o.status = Status.Cancelled;
        payable(o.buyer).transfer(o.amount);

        emit OrderCancelled(id);
    }
}
