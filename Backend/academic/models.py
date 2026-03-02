from django.db import models

# Create your models here.
class UsuarioAcademico(models.Model):
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    codigo_institucional = models.CharField(max_length=20, unique=True)


class TipoUsuario(models.Model):
    tipo = models.CharField(max_length=100)


class Institucion(models.Model):
    nombre = models.CharField(max_length=255)


class DatosUsuario(models.Model):
    usuario_academico = models.OneToOneField(UsuarioAcademico, on_delete=models.CASCADE)
    tipo_usuario = models.ForeignKey(TipoUsuario, on_delete=models.CASCADE)
    institucion = models.ForeignKey(Institucion, on_delete=models.CASCADE)
    nombre = models.CharField(max_length=255)
    apellido = models.CharField(max_length=255)
    direccion = models.CharField(max_length=255, blank=True, null=True)
    celular = models.CharField(max_length=20, blank=True, null=True)
    estatus = models.CharField(max_length=20)


class Platillo(models.Model):
    nombre = models.CharField(max_length=255)
    descripcion = models.TextField(blank=True, null=True)
    calorias_totales = models.DecimalField(max_digits=8, decimal_places=2)
    
    def __str__(self):
        return self.nombre


class Ingrediente(models.Model):
    TIPO_CHOICES = [
        ('proteina', 'Proteína'),
        ('carbohidrato', 'Carbohidrato'),
        ('grasa', 'Grasa'),
        ('vegetal', 'Vegetal'),
        ('fruta', 'Fruta'),
        ('lacteo', 'Lácteo'),
        ('otro', 'Otro'),
    ]
    
    nombre = models.CharField(max_length=255)
    calorias = models.DecimalField(max_digits=8, decimal_places=2)
    porcion = models.CharField(max_length=100)  # Ej: "100g", "1 taza", "1 unidad"
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    
    def __str__(self):
        return f"{self.nombre} ({self.porcion})"


class IngredientePlatillo(models.Model):
    platillo = models.ForeignKey(Platillo, on_delete=models.CASCADE, related_name='ingredientes')
    ingrediente = models.ForeignKey(Ingrediente, on_delete=models.CASCADE)
    descripcion = models.CharField(max_length=255, blank=True, null=True)
    calorias_totales = models.DecimalField(max_digits=8, decimal_places=2)
    porcion_total = models.CharField(max_length=100)  # Ej: "200g", "2 tazas"
    
    class Meta:
        unique_together = ('platillo', 'ingrediente')
    
    def __str__(self):
        return f"{self.platillo.nombre} - {self.ingrediente.nombre}"