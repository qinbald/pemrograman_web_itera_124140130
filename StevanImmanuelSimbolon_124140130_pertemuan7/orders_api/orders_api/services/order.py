from ..models import Order


class OrderService:
    """Lapisan logika bisnis untuk pengelolaan data Order."""

    @staticmethod
    def get_all_orders(dbsession):
        return (
            dbsession.query(Order)
            .filter(Order.is_active == True)  # noqa: E712
            .order_by(Order.id.asc())
            .all()
        )

    @staticmethod
    def get_order_by_id(dbsession, order_id):
        return (
            dbsession.query(Order)
            .filter(Order.id == order_id, Order.is_active == True)  # noqa: E712
            .first()
        )

    @staticmethod
    def get_order_by_code(dbsession, order_code):
        return dbsession.query(Order).filter(Order.order_code == order_code).first()

    @staticmethod
    def get_orders_by_user_id(dbsession, user_id):
        return (
            dbsession.query(Order)
            .filter(Order.user_id == user_id, Order.is_active == True)  # noqa: E712
            .order_by(Order.id.asc())
            .all()
        )

    @staticmethod
    def create_order(dbsession, data):
        order = Order(
            order_code=data['order_code'],
            item_name=data['item_name'],
            total_price=data['total_price'],
            status=data.get('status', 'pending'),
            is_active=data.get('is_active', True),
            user_id=data['user_id'],
        )
        dbsession.add(order)
        dbsession.flush()
        return order

    @staticmethod
    def update_order(dbsession, order, data):
        if 'item_name' in data:
            order.item_name = data['item_name']
        if 'total_price' in data:
            order.total_price = data['total_price']
        if 'status' in data:
            order.status = data['status']
        if 'is_active' in data:
            order.is_active = data['is_active']

        dbsession.add(order)
        dbsession.flush()
        return order

    @staticmethod
    def delete_order(dbsession, order):
        """Soft delete order dengan mengubah status is_active menjadi False."""
        order.is_active = False
        dbsession.add(order)
        dbsession.flush()
        return order
