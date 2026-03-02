"""
URL configuration for udfitapp project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from academic.views import (
    UsuarioAcademicoViewSet,
    TipoUsuarioViewSet,
    InstitucionViewSet,
    DatosUsuarioViewSet,
    PlatilloViewSet,
    IngredienteViewSet,
    IngredientePlatilloViewSet
)

# Configuración del router de DRF
router = routers.DefaultRouter()
router.register(r'usuarios-academicos', UsuarioAcademicoViewSet)
router.register(r'tipos-usuario', TipoUsuarioViewSet)
router.register(r'instituciones', InstitucionViewSet)
router.register(r'datos-usuario', DatosUsuarioViewSet)

# Rutas para platillos e ingredientes
router.register(r'platillos', PlatilloViewSet)
router.register(r'ingredientes', IngredienteViewSet)
router.register(r'ingredientes-platillo', IngredientePlatilloViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),

    # Autenticación JWT
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
