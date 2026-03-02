import Button from "@/src/components/Button";
import { useRouter } from 'expo-router';
import { Image, ScrollView, View, Text} from "react-native";


export default function Index() {
    const router = useRouter();
    return (
        
        
        <ScrollView className="flex-1 py-20 bg-white">
            <View className="flex-1 px-6 pt-12 pb-8">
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
                        source={require("@/src/assets/People.jpeg")}
                        className="w-full h-96"
                        resizeMode="contain"
                    />
                </View>
                    
                {/* Buttons */}
                <View className="gap-5 py-10 mt-auto">
                    
                    <Button 
                        title="Registrate" 
                        variant="outline"
                        onPress={() => router.push('/register')}
                    />
                    <Button 
                        title="Iniciar sesion" 
                        variant="primary"
                        onPress={() => router.push('/loginMedic')}
                    />
                    
                    {/* Divider line */}
                    <View className="h-px my-1 bg-gray-600" />
                    
                    <Button 
                        title="Iniciar como paciente" 
                        variant="secondary"
                        onPress={() => router.push('/loginPacient')}
                    />
                    
                    <Button 
                        title="Entrar como invitado" 
                        variant="outline"
                        onPress={() => router.push('/menuPrincipal')}
                    />
                </View>

                
            </View>
        </ScrollView>
    );
}