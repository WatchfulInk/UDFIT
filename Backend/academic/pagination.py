from rest_framework.pagination import PageNumberPagination


class CustomPageNumberPagination(PageNumberPagination):
    """
    Paginación que acepta ?page_size=N en la URL.
    Ejemplo: /api/platillos/?page_size=10000  → devuelve todos
    """
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 10000
