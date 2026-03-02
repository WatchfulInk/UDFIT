from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from .models import (
    UsuarioAcademico, TipoUsuario, Institucion, DatosUsuario,
    Platillo, Ingrediente, IngredientePlatillo
)


class UsuarioAcademicoSerializer(serializers.ModelSerializer):
    """Serializer para leer usuarios (NO expone contraseña)"""
    class Meta:
        model = UsuarioAcademico
        fields = ['id', 'username', 'email', 'codigo_institucional']
        read_only_fields = ['id']


class UsuarioAcademicoCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear usuarios con contraseña hasheada"""
    password = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = UsuarioAcademico
        fields = ['id', 'username', 'email', 'password', 'codigo_institucional']
        read_only_fields = ['id']
    
    def validate_email(self, value):
        """Validar que el email sea institucional"""
        if not value.endswith('@alumnos.udg.mx'):
            raise serializers.ValidationError("El email debe ser institucional (@alumnos.udg.mx)")
        return value
    
    def create(self, validated_data):
        """Hashear contraseña antes de guardar"""
        validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)


class TipoUsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoUsuario
        fields = '__all__'


class InstitucionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Institucion
        fields = '__all__'


class DatosUsuarioSerializer(serializers.ModelSerializer):
    """Serializer con información completa del usuario"""
    usuario_info = UsuarioAcademicoSerializer(source='usuario_academico', read_only=True)
    tipo_usuario_nombre = serializers.CharField(source='tipo_usuario.tipo', read_only=True)
    institucion_nombre = serializers.CharField(source='institucion.nombre', read_only=True)
    
    class Meta:
        model = DatosUsuario
        fields = '__all__'
        
    def validate_celular(self, value):
        """Validar formato de celular mexicano (opcional)"""
        if value and value.strip():  # Solo validar si hay valor
            if not value.startswith('+52'):
                raise serializers.ValidationError("El celular debe tener formato +52XXXXXXXXXX")
        return value


# ============= SERIALIZERS PARA PLATILLOS E INGREDIENTES =============

class IngredienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ingrediente
        fields = ['id', 'nombre', 'calorias', 'porcion', 'tipo']
        read_only_fields = ['id']


class IngredientePlatilloSerializer(serializers.ModelSerializer):
    """Serializer para la relación ingrediente-platillo"""
    ingrediente_info = IngredienteSerializer(source='ingrediente', read_only=True)
    
    class Meta:
        model = IngredientePlatillo
        fields = ['id', 'platillo', 'ingrediente', 'ingrediente_info', 
                  'descripcion', 'calorias_totales', 'porcion_total']
        read_only_fields = ['id']


class PlatilloSerializer(serializers.ModelSerializer):
    """Serializer completo con ingredientes anidados"""
    ingredientes = IngredientePlatilloSerializer(many=True, read_only=True)
    
    class Meta:
        model = Platillo
        fields = ['id', 'nombre', 'descripcion', 'calorias_totales', 'ingredientes']
        read_only_fields = ['id']


class PlatilloCreateSerializer(serializers.ModelSerializer):
    """Serializer simplificado para crear platillos"""
    class Meta:
        model = Platillo
        fields = ['id', 'nombre', 'descripcion', 'calorias_totales']
        read_only_fields = ['id']
