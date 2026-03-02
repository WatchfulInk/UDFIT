import Button from "@/src/components/Button";
import { useRouter } from "expo-router";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

export default function login_medic() {
  const router = useRouter();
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
        <View className="items-center mb-8">
          <Image
            source={require("@/src/assets/Logo.jpeg")}
            className="h-20 w-72"
            resizeMode="contain"
          />
        </View>

        {/* Illustration */}
        <View className="items-center mb-12">
          <Image
            source={require("@/src/assets/PeopleLogin.png")}
            className="w-full h-96"
            resizeMode="contain"
          />
        </View>

        {/* Divider line */}
        <View className="h-px my-1 bg-gray-600" />

        {/* Buttons */}
        <View className="gap-5 py-10 mt-auto">
          <Button
            title="Iniciar sesion"
            variant="primary"
            onPress={() => console.log("Iniciar sesion pressed")}
          />
        </View>
        {/* Links */}
        <View className="items-center gap-2 mt-6">
          <Text className="text-sm text-gray-700">
            Olvidaste tu contraseña?{" "}
            <Text className="text-blue-600 underline" onPress={() => {}}>
              Recuperar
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
