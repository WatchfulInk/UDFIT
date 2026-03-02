from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import (
    UsuarioAcademico, TipoUsuario, Institucion, DatosUsuario,
    Platillo, Ingrediente, IngredientePlatillo
)
from .serializers import (
    UsuarioAcademicoSerializer,
    UsuarioAcademicoCreateSerializer,
    TipoUsuarioSerializer,
    InstitucionSerializer,
    DatosUsuarioSerializer,
    PlatilloSerializer,
    PlatilloCreateSerializer,
    IngredienteSerializer,
    IngredientePlatilloSerializer
)


class UsuarioAcademicoViewSet(viewsets.ModelViewSet):
    """ViewSet para usuarios académicos con seguridad"""
    queryset = UsuarioAcademico.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UsuarioAcademicoCreateSerializer
        return UsuarioAcademicoSerializer
    
    def get_permissions(self):
        # Permitir registro público
        if self.action in ['create', 'list']:
            return [AllowAny()]
        return [IsAuthenticated()]


class TipoUsuarioViewSet(viewsets.ReadOnlyModelViewSet):
    """Solo lectura de tipos de usuario (protegido)"""
    queryset = TipoUsuario.objects.all()
    serializer_class = TipoUsuarioSerializer
    permission_classes = [AllowAny]  # Público para registro


class InstitucionViewSet(viewsets.ReadOnlyModelViewSet):
    """Solo lectura de instituciones (protegido)"""
    queryset = Institucion.objects.all()
    serializer_class = InstitucionSerializer
    permission_classes = [AllowAny]  # Público para registro


class DatosUsuarioViewSet(viewsets.ModelViewSet):
    """ViewSet protegido para datos de usuario"""
    queryset = DatosUsuario.objects.all()
    serializer_class = DatosUsuarioSerializer
    
    def get_permissions(self):
        # Permitir creación pública para registro, el resto requiere autenticación
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def create(self, request, *args, **kwargs):
        """Override create para debug"""
        print("=== DATOS RECIBIDOS EN /api/datos-usuario/ ===")
        print("Request data:", request.data)
        
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("ERRORES DE VALIDACIÓN:", serializer.errors)
        
        return super().create(request, *args, **kwargs)
    
    @action(detail=False, methods=['get'])
    def mi_perfil(self, request):
        """Endpoint para obtener el perfil del usuario autenticado"""
        try:
            datos = DatosUsuario.objects.get(usuario_academico=request.user)
            serializer = self.get_serializer(datos)
            return Response(serializer.data)
        except DatosUsuario.DoesNotExist:
            return Response(
                {"error": "No se encontró perfil para este usuario"},
                status=status.HTTP_404_NOT_FOUND
            )


# ============= VIEWSETS PARA PLATILLOS E INGREDIENTES =============

class PlatilloViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar platillos"""
    queryset = Platillo.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return PlatilloCreateSerializer
        return PlatilloSerializer
    
    def get_permissions(self):
        # Permitir acceso público para todos (modo invitado)
        if self.action in ['list', 'retrieve', 'create', 'update', 'partial_update', 'destroy']:
            return [AllowAny()]
        return [IsAuthenticated()]


class IngredienteViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar ingredientes"""
    queryset = Ingrediente.objects.all()
    serializer_class = IngredienteSerializer
    
    def get_permissions(self):
        # Permitir acceso público para todos (modo invitado)
        if self.action in ['list', 'retrieve', 'create', 'update', 'partial_update', 'destroy']:
            return [AllowAny()]
        return [IsAuthenticated()]


class IngredientePlatilloViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar la relación ingrediente-platillo"""
    queryset = IngredientePlatillo.objects.all()
    serializer_class = IngredientePlatilloSerializer
    
    def get_permissions(self):
        # Permitir acceso público para todos (modo invitado)
        if self.action in ['list', 'retrieve', 'por_platillo', 'create', 'update', 'partial_update', 'destroy']:
            return [AllowAny()]
        return [IsAuthenticated()]
    
    @action(detail=False, methods=['get'], url_path='por-platillo/(?P<platillo_id>[0-9]+)', permission_classes=[AllowAny])
    def por_platillo(self, request, platillo_id=None):
        """Obtener todos los ingredientes de un platillo específico"""
        ingredientes = self.queryset.filter(platillo_id=platillo_id)
        serializer = self.get_serializer(ingredientes, many=True)
        return Response(serializer.data)
