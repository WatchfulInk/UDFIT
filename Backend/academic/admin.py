from django.contrib import admin
from .models import (
    UsuarioAcademico, TipoUsuario, Institucion, DatosUsuario,
    Platillo, Ingrediente, IngredientePlatillo
)


class IngredientePlatilloInline(admin.TabularInline):
    """Inline para mostrar ingredientes dentro del platillo"""
    model = IngredientePlatillo
    extra = 1
    fields = ('ingrediente', 'porcion_total', 'calorias_totales', 'descripcion')


@admin.register(UsuarioAcademico)
class UsuarioAcademicoAdmin(admin.ModelAdmin):
    list_display = ('username', 'email', 'codigo_institucional')
    search_fields = ('username', 'email', 'codigo_institucional')


@admin.register(TipoUsuario)
class TipoUsuarioAdmin(admin.ModelAdmin):
    list_display = ('id', 'tipo')
    search_fields = ('tipo',)


@admin.register(Institucion)
class InstitucionAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre')
    search_fields = ('nombre',)


@admin.register(DatosUsuario)
class DatosUsuarioAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'apellido', 'tipo_usuario', 'institucion', 'estatus')
    list_filter = ('tipo_usuario', 'institucion', 'estatus')
    search_fields = ('nombre', 'apellido', 'usuario_academico__email')


@admin.register(Platillo)
class PlatilloAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'calorias_totales', 'get_num_ingredientes')
    search_fields = ('nombre', 'descripcion')
    inlines = [IngredientePlatilloInline]
    
    def get_num_ingredientes(self, obj):
        return obj.ingredientes.count()
    get_num_ingredientes.short_description = 'Ingredientes'


@admin.register(Ingrediente)
class IngredienteAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'tipo', 'calorias', 'porcion')
    list_filter = ('tipo',)
    search_fields = ('nombre',)


@admin.register(IngredientePlatillo)
class IngredientePlatilloAdmin(admin.ModelAdmin):
    list_display = ('platillo', 'ingrediente', 'porcion_total', 'calorias_totales')
    list_filter = ('platillo', 'ingrediente__tipo')
    search_fields = ('platillo__nombre', 'ingrediente__nombre')
