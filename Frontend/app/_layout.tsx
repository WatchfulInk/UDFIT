import { Stack } from "expo-router";
import "../global.css";

export default function RootLayout() {
    return (
        <Stack>
            <Stack.Screen name="index" options={{ title: "Inicio", headerShown: false }} />
            <Stack.Screen name="register" options={{ title: "Registro", headerShown: false }} />
            <Stack.Screen name="loginPacient" options={{ title:"Login paciente", headerShown: false}}/>
            <Stack.Screen name="loginMedic" options={{ title:"Login medico", headerShown: false}}/>
        </Stack>
    );
}