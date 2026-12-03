from ..models import User


class UserService:
    """Lapisan logika bisnis untuk pengelolaan data User."""

    @staticmethod
    def get_all_users(dbsession):
        return (
            dbsession.query(User)
            .filter(User.is_active == True)  # noqa: E712
            .order_by(User.id.asc())
            .all()
        )

    @staticmethod
    def get_user_by_id(dbsession, user_id):
        return (
            dbsession.query(User)
            .filter(User.id == user_id, User.is_active == True)  # noqa: E712
            .first()
        )

    @staticmethod
    def get_user_by_email(dbsession, email):
        return dbsession.query(User).filter(User.email == email).first()

    @staticmethod
    def create_user(dbsession, data):
        user = User(
            name=data['name'],
            email=data['email'],
            birth_date=data['birth_date'],
            is_active=data.get('is_active', True),
        )
        dbsession.add(user)
        dbsession.flush()
        return user

    @staticmethod
    def update_user(dbsession, user, data):
        if 'name' in data:
            user.name = data['name']
        if 'email' in data:
            user.email = data['email']
        if 'birth_date' in data:
            user.birth_date = data['birth_date']
        if 'is_active' in data:
            user.is_active = data['is_active']

        dbsession.add(user)
        dbsession.flush()
        return user

    @staticmethod
    def delete_user(dbsession, user):
        """Soft delete user dengan mengubah status is_active menjadi False."""
        user.is_active = False
        dbsession.add(user)
        dbsession.flush()
        return user
