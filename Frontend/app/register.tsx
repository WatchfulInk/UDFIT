import AnimationLabelInput from "@/src/components/AnimationLabelInput";
import AnimationLabelInputPassword from "@/src/components/AnimationLabelInputPassword";
import Button from "@/src/components/Button";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import {
    Alert,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
} from "react-native";
import { Picker } from '@react-native-picker/picker';
import { apiService, TipoUsuario, Institucion } from "@/services/api";

export default function register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [institutionalCode, setInstitutionalCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tipoUsuarioId, setTipoUsuarioId] = useState<number | null>(null);
  const [institucionId, setInstitucionId] = useState<number | null>(null);
  
  const [tiposUsuario, setTiposUsuario] = useState<TipoUsuario[]>([]);
  const [instituciones, setInstituciones] = useState<Institucion[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const router = useRouter();

  // Cargar tipos de usuario e instituciones al montar el componente
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoadingData(true);
        const [tipos, insts] = await Promise.all([
          apiService.getTiposUsuario(),
          apiService.getInstituciones(),
        ]);
        setTiposUsuario(tipos);
        setInstituciones(insts);
        
        // Seleccionar "Estudiante" por defecto
        const tipoEstudiante = tipos.find(t => t.tipo.toLowerCase() === 'estudiante');
        if (tipoEstudiante) {
          setTipoUsuarioId(tipoEstudiante.id);
        }
      } catch (error) {
        Alert.alert("Error", "No se pudieron cargar los datos. Verifica tu conexión.");
        console.error(error);
      } finally {
        setLoadingData(false);
      }
    };
    
    cargarDatos();
  }, []);

  // Error states
  const [errors, setErrors] = useState({
    firstName: false,
    lastName: false,
    email: false,
    institutionalCode: false,
    password: false,
    confirmPassword: false,
    tipoUsuario: false,
    institucion: false,
  });

  // Validation functions (letters and spaces)
  const handleNameChange = (text: string, setter: (value: string) => void) => {
    const validText = text.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, "");
    setter(validText);
  };
  // Only numbers
  const handleInstitutionalCodeChange = (text: string) => {
    const validText = text.replace(/[^0-9]/g, "");
    setInstitutionalCode(validText);
  };

  // Validation of characters for email
  const handleEmailChange = (text: string) => {
    const validText = text.toLowerCase().replace(/[^a-z0-9@.]/g, "");
    if (validText.includes("@")) {
      const parts = validText.split("@");
      const username = parts[0];
      setEmail(username + "@alumnos.udg.mx");
    } else {
      setEmail(validText);
    }
  };

  // Calculate password strength
  const getPasswordStrength = () => {
    if (!password) return { strength: 0, label: "", color: "" };
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength: 2, label: "Débil", color: "#EF4444" }; // Rojo
    if (strength <= 3) return { strength: 3, label: "Media", color: "#F97316" }; // Naranja
    if (strength <= 4)
      return { strength: 4, label: "Segura", color: "#22C55E" }; // Verde
    return { strength: 5, label: "Muy Segura", color: "#3B82F6" }; // Azul
  };

  const passwordStrength = getPasswordStrength();

  // Validation function
  const handleRegister = async () => {
    const newErrors = {
      firstName: false,
      lastName: false,
      email: false,
      institutionalCode: false,
      password: false,
      confirmPassword: false,
      tipoUsuario: false,
      institucion: false,
    };

    let errorMessages: string[] = [];

    // Validate first name
    if (!firstName.trim()) {
      newErrors.firstName = true;
      errorMessages.push("• Primer nombre es requerido");
    }

    // Validate last name
    if (!lastName.trim()) {
      newErrors.lastName = true;
      errorMessages.push("• Apellido es requerido");
    }

    // Validate email
    if (!email.trim()) {
      newErrors.email = true;
      errorMessages.push("• Correo institucional es requerido");
    } else if (!email.endsWith("@alumnos.udg.mx")) {
      newErrors.email = true;
      errorMessages.push("• El correo debe terminar en @alumnos.udg.mx");
    }

    // Validate institutional code
    if (!institutionalCode.trim()) {
      newErrors.institutionalCode = true;
      errorMessages.push("• Código institucional es requerido");
    }

    // Validate tipo de usuario
    if (!tipoUsuarioId) {
      newErrors.tipoUsuario = true;
      errorMessages.push("• Debes seleccionar un tipo de usuario");
    }

    // Validate institución
    if (!institucionId) {
      newErrors.institucion = true;
      errorMessages.push("• Debes seleccionar una institución");
    }

    // Validate password
    if (!password.trim()) {
      newErrors.password = true;
      errorMessages.push("• Contraseña es requerida");
    } else if (password.length < 8) {
      newErrors.password = true;
      errorMessages.push("• La contraseña debe tener al menos 8 caracteres");
    }

    // Validate confirm password
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = true;
      errorMessages.push("• Debes confirmar tu contraseña");
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = true;
      errorMessages.push("• Las contraseñas no coinciden");
    }

    setErrors(newErrors);

    // Show alert if there are errors
    if (errorMessages.length > 0) {
      Alert.alert(
        "Campos incompletos",
        "Por favor completa los siguientes campos:\n\n" +
          errorMessages.join("\n"),
        [{ text: "Entendido" }],
      );
      return;
    }

    // If validation passes, proceed with registration
    setLoading(true);
    try {
      // Crear username basado en el email
      const username = email.split('@')[0];
      
      await apiService.registroCompleto(
        username,
        email,
        password,
        institutionalCode,
        firstName,
        lastName,
        tipoUsuarioId!,
        institucionId!
      );

      Alert.alert(
        "Registro exitoso", 
        "Tu cuenta ha sido creada correctamente", 
        [
          { 
            text: "OK", 
            onPress: () => router.push("/loginMedic")
          }
        ]
      );
    } catch (error: any) {
      console.error("Error en registro:", error);
      let errorMsg = "Ocurrió un error al registrar. Intenta de nuevo.";
      
      try {
        const errorData = JSON.parse(error.message);
        if (errorData.username) {
          errorMsg = "El nombre de usuario ya existe";
        } else if (errorData.email) {
          errorMsg = "El email ya está registrado";
        } else if (errorData.codigo_institucional) {
          errorMsg = "El código institucional ya está registrado";
        }
      } catch (e) {
        // Keep default error message
      }
      
      Alert.alert("Error en registro", errorMsg, [{ text: "OK" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-16 pb-8">
        {/* Return Buttom*/}
        <TouchableOpacity onPress={() => router.back()}>
          <Image
            source={require("@/src/assets/ReturnButton.png")}
            className="w-5 h-10"
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Logo */}
        <View className="items-center pb-5 mb-2">
          <Image
            source={require("@/src/assets/Logo.jpeg")}
            className="h-20 w-72"
            resizeMode="contain"
          />
        </View>

        {loadingData ? (
          <View className="flex-1 items-center justify-center py-20">
            <ActivityIndicator size="large" color="#0284c7" />
            <Text className="mt-4 text-gray-600">Cargando datos...</Text>
          </View>
        ) : (
          <>
            {/* Form */}
            <View className="gap-5">
              {/* First Name */}
              <AnimationLabelInput
                label="Primer nombre"
                value={firstName}
                onChangeText={(text) => handleNameChange(text, setFirstName)}
                isRequired
                hasError={errors.firstName}
              />

              {/* Last Name */}
              <AnimationLabelInput
                label="Apellido:"
                value={lastName}
                onChangeText={(text) => handleNameChange(text, setLastName)}
                hasError={errors.lastName}
              />

              {/* Institutional Email */}
              <AnimationLabelInput
                label="Correo institucional: ejem@alumnos.udg.mx"
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                hasError={errors.email}
              />

              {/* Institutional Code */}
              <AnimationLabelInput
                label="Codigo institucional:"
                value={institutionalCode}
                onChangeText={handleInstitutionalCodeChange}
                keyboardType="numeric"
                hasError={errors.institutionalCode}
              />

              {/* Tipo de Usuario */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Tipo de usuario: <Text className="text-red-500">*</Text>
                </Text>
                <View className={`border rounded-lg ${errors.tipoUsuario ? 'border-red-500' : 'border-gray-300'}`}>
                  <Picker
                    selectedValue={tipoUsuarioId}
                    onValueChange={(value) => setTipoUsuarioId(value)}
                  >
                    <Picker.Item label="Selecciona un tipo" value={null} />
                    {tiposUsuario.map((tipo) => (
                      <Picker.Item key={tipo.id} label={tipo.tipo} value={tipo.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Institución */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Institución: <Text className="text-red-500">*</Text>
                </Text>
                <View className={`border rounded-lg ${errors.institucion ? 'border-red-500' : 'border-gray-300'}`}>
                  <Picker
                    selectedValue={institucionId}
                    onValueChange={(value) => setInstitucionId(value)}
                  >
                    <Picker.Item label="Selecciona una institución" value={null} />
                    {instituciones.map((inst) => (
                      <Picker.Item key={inst.id} label={inst.nombre} value={inst.id} />
                    ))}
                  </Picker>
                </View>
              </View>

          {/* Password */}
          <AnimationLabelInputPassword
            label="Contrasena:"
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            hasError={errors.password}
          />

          {/* Confirm Password */}
          <AnimationLabelInputPassword
            label="Valida tu contrasena:"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            autoCapitalize="none"
            hasError={errors.confirmPassword}
          />

          {/* Password Strength Indicator */}
          {password && (
            <View className="items-center mt-2">
              <View className="flex-row gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <View
                    key={level}
                    className="w-12 h-1 rounded"
                    style={{
                      backgroundColor:
                        level <= passwordStrength.strength
                          ? passwordStrength.color
                          : "#d1d5db",
                    }}
                  />
                ))}
              </View>
              <Text
                className="text-base font-medium"
                style={{ color: passwordStrength.color }}
              >
                {passwordStrength.label}
              </Text>
            </View>
          )}

              {/* Divider line */}
              <View className="h-px my-1 bg-gray-600" />
            </View>

            {/* Register Button */}
            <View className="mt-8">
              <Button
                title={loading ? "Registrando..." : "Registrate"}
                variant="primary"
                onPress={handleRegister}
                disabled={loading}
              />
              {loading && (
                <ActivityIndicator size="small" color="#0284c7" style={{ marginTop: 10 }} />
              )}
            </View>
          </>
        )}

        {/* Links */}
        <View className="items-center gap-2 mt-6">
          <Text className="text-sm text-gray-700">
            Ya tienes una cuenta? prueba{" "}
            <Text
              className="text-blue-600 underline"
              onPress={() => router.push("/loginMedic")}
            >
              iniciar sesion
            </Text>
            .
          </Text>
          <Text className="text-sm text-gray-700">
            Deseas iniciar sesion como paciente?{" "}
            <Text
              className="text-blue-600 underline"
              onPress={() => router.push("/loginPacient")}
            >
              pulsa aqui
            </Text>
            .
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
