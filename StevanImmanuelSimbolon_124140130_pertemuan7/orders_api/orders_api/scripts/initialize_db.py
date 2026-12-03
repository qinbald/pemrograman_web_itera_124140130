from datetime import date
import sys

from sqlalchemy.exc import OperationalError
import transaction

from ..models import (
    Order,
    User,
    get_database_url,
    get_engine,
    get_session_factory,
    get_tm_session,
)


def setup_models(dbsession):
    """Mengisi data awal tokoh Romawi secara idempoten (aman dijalankan berulang)."""
    data_awal = [
        {
            'user': {
                'name': 'Marcus Aurelius',
                'email': 'marcus.aurelius@roma.example',
                'birth_date': date(121, 4, 26),
            },
            'order': {
                'order_code': 'ORD-ROM-001',
                'item_name': 'Gulungan Naskah Meditations',
                'total_price': 150000.0,
                'status': 'completed',
            },
        },
        {
            'user': {
                'name': 'Publius Aelius Hadrianus',
                'email': 'hadrianus@roma.example',
                'birth_date': date(76, 1, 24),
            },
            'order': {
                'order_code': 'ORD-ROM-002',
                'item_name': 'Jubah Senator Ungu',
                'total_price': 450000.0,
                'status': 'paid',
            },
        },
        {
            'user': {
                'name': 'Flavius Constantinus',
                'email': 'constantinus@roma.example',
                'birth_date': date(272, 2, 27),
            },
            'order': {
                'order_code': 'ORD-ROM-003',
                'item_name': 'Perisai Scutum Legiun',
                'total_price': 320000.0,
                'status': 'pending',
            },
        },
    ]

    for item in data_awal:
        user_data = item['user']
        order_data = item['order']

        user = dbsession.query(User).filter_by(email=user_data['email']).first()
        if user is None:
            user = User(
                name=user_data['name'],
                email=user_data['email'],
                birth_date=user_data['birth_date'],
                is_active=True,
            )
            dbsession.add(user)
            dbsession.flush()

        order = dbsession.query(Order).filter_by(order_code=order_data['order_code']).first()
        if order is None:
            order = Order(
                order_code=order_data['order_code'],
                item_name=order_data['item_name'],
                total_price=order_data['total_price'],
                status=order_data['status'],
                is_active=True,
                user_id=user.id,
            )
            dbsession.add(order)


def main(argv=sys.argv):
    """Menjalankan seeding data awal ke database PostgreSQL."""
    settings = {'sqlalchemy.url': get_database_url()}
    engine = get_engine(settings)
    session_factory = get_session_factory(engine)

    try:
        with transaction.manager:
            dbsession = get_tm_session(session_factory, transaction.manager)
            setup_models(dbsession)
        print('Seeding data tokoh Romawi (users & orders) berhasil!')
    except OperationalError as err:
        print('Gagal terhubung ke database PostgreSQL:', err)
        sys.exit(1)


if __name__ == '__main__':
    main()
