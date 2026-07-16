import unittest
from unittest.mock import patch

from flask import Flask

from app.routes.api.search import init_routes


class TestSearchRoutes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = Flask(__name__)
        cls.app.register_blueprint(init_routes())
        cls.client = cls.app.test_client()

    def test_search_route_uses_search_service_instance(self):
        expected = [{
            'title': 'Projects/B/笔记1',
            'url': '/codex-project-b',
            'preview': 'BetaSearch 内容',
            'highlight': [],
        }]

        with patch('app.routes.api.search.search_service.search_notes', return_value=expected) as mock_search:
            response = self.client.get('/api/search?q=BetaSearch')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), expected)
        mock_search.assert_called_once_with('BetaSearch')

    def test_search_route_ignores_short_queries(self):
        with patch('app.routes.api.search.search_service.search_notes') as mock_search:
            response = self.client.get('/api/search?q=a')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), [])
        mock_search.assert_not_called()


if __name__ == '__main__':
    unittest.main()
