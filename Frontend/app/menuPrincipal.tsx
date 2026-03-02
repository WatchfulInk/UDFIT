import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MenuPrincipal() {
    const router = useRouter();

    const menuOptions = [
        {
            id: 1,
            title: 'Platillos',
            description: 'Explora nuestro catálogo de platillos saludables',
            icon: 'restaurant' as const,
            route: '/platillos/listaPlatillos',
            color: '#10b981',
        },
        {
            id: 2,
            title: 'Ingredientes',
            description: 'Conoce los ingredientes disponibles',
            icon: 'nutrition' as const,
            route: '/ingredientes/listaIngredientes',
            color: '#f59e0b',
        },
        {
            id: 3,
            title: 'Mi Perfil',
            description: 'Ver mi información (requiere login)',
            icon: 'person' as const,
            route: '/loginMedic',
            color: '#3b82f6',
        },
    ];

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => router.back()}
                    style={styles.backButton}
                >
                    <Ionicons name="arrow-back" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Menú Principal</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Welcome Section */}
            <View style={styles.welcomeSection}>
                <Ionicons name="leaf" size={48} color="#10b981" />
                <Text style={styles.welcomeTitle}>Bienvenido a UDFIT</Text>
                <Text style={styles.welcomeSubtitle}>Modo Invitado</Text>
            </View>

            {/* Menu Options */}
            <View style={styles.menuContainer}>
                {menuOptions.map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        style={[styles.menuCard, { borderLeftColor: option.color }]}
                        onPress={() => router.push(option.route as any)}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: option.color + '20' }]}>
                            <Ionicons name={option.icon} size={32} color={option.color} />
                        </View>
                        <View style={styles.menuTextContainer}>
                            <Text style={styles.menuTitle}>{option.title}</Text>
                            <Text style={styles.menuDescription}>{option.description}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Footer Info */}
            <View style={styles.footerInfo}>
                <Text style={styles.footerText}>
                    ℹ️ Estás navegando como invitado. Regístrate para acceder a todas las funciones.
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    welcomeSection: {
        alignItems: 'center',
        paddingVertical: 40,
        backgroundColor: 'white',
        marginBottom: 20,
    },
    welcomeTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 12,
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 4,
    },
    menuContainer: {
        paddingHorizontal: 20,
    },
    menuCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 12,
        marginBottom: 16,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    menuTextContainer: {
        flex: 1,
    },
    menuTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    menuDescription: {
        fontSize: 14,
        color: '#6b7280',
    },
    footerInfo: {
        backgroundColor: '#fef3c7',
        padding: 16,
        marginHorizontal: 20,
        marginVertical: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#fbbf24',
    },
    footerText: {
        fontSize: 14,
        color: '#92400e',
        textAlign: 'center',
    },
});
