import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiService, Platillo, CrearPlatillo } from '@/services/api';

export default function EditarPlatillo() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [platillo, setPlatillo] = useState<Platillo | null>(null);
    const [formData, setFormData] = useState<CrearPlatillo>({
        nombre: '',
        descripcion: '',
        calorias_totales: 0,
    });

    useEffect(() => {
        cargarPlatillo();
    }, []);

    const cargarPlatillo = async () => {
        try {
            setLoading(true);
            const data = await apiService.getPlatillo(Number(id));
            setPlatillo(data);
            setFormData({
                nombre: data.nombre,
                descripcion: data.descripcion || '',
                calorias_totales: data.calorias_totales,
            });
        } catch (error) {
            console.error('Error cargando platillo:', error);
            Alert.alert('Error', 'No se pudo cargar el platillo');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!formData.nombre.trim()) {
            Alert.alert('Error', 'El nombre del platillo es requerido');
            return;
        }

        if (formData.calorias_totales <= 0) {
            Alert.alert('Error', 'Las calorías totales deben ser un número positivo');
            return;
        }

        try {
            setSaving(true);
            await apiService.actualizarPlatillo(Number(id), {
                nombre: formData.nombre.trim(),
                descripcion: (formData.descripcion ?? '').trim() || undefined,
                calorias_totales: formData.calorias_totales,
            });

            Alert.alert('Éxito', 'Platillo actualizado correctamente', [
                {
                    text: 'OK',
                    onPress: () => router.back(),
                },
            ]);
        } catch (error: any) {
            console.error('Error actualizando platillo:', error);
            Alert.alert('Error', 'No se pudo actualizar el platillo');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#10b981" />
                <Text style={styles.loadingText}>Cargando platillo...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Editar Platillo</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.form}>
                    {/* Nombre */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Nombre <Text style={styles.required}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Ensalada César con Pollo"
                            value={formData.nombre}
                            onChangeText={(text) =>
                                setFormData({ ...formData, nombre: text })
                            }
                        />
                    </View>

                    {/* Descripción */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Descripción</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descripción del platillo..."
                            value={formData.descripcion}
                            onChangeText={(text) =>
                                setFormData({ ...formData, descripcion: text })
                            }
                            multiline
                            numberOfLines={4}
                        />
                    </View>

                    {/* Calorías */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Calorías Totales <Text style={styles.required}>*</Text>
                        </Text>
                        <View style={styles.inputWithIcon}>
                            <Ionicons name="flame" size={20} color="#ef4444" style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, styles.inputWithPadding]}
                                placeholder="450"
                                value={String(formData.calorias_totales)}
                                onChangeText={(text) =>
                                    setFormData({
                                        ...formData,
                                        calorias_totales: parseFloat(text) || 0,
                                    })
                                }
                                keyboardType="decimal-pad"
                            />
                            <Text style={styles.inputSuffix}>kcal</Text>
                        </View>
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        style={[styles.submitButton, saving && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Ionicons name="checkmark-circle" size={24} color="white" />
                                <Text style={styles.submitButtonText}>Guardar Cambios</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6b7280',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: '#10b981',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    content: {
        flex: 1,
    },
    form: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 8,
    },
    required: {
        color: '#ef4444',
    },
    input: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#1f2937',
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    inputWithIcon: {
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: 12,
        zIndex: 1,
    },
    inputWithPadding: {
        paddingLeft: 40,
        paddingRight: 60,
    },
    inputSuffix: {
        position: 'absolute',
        right: 12,
        fontSize: 14,
        color: '#6b7280',
        fontWeight: '600',
    },
    submitButton: {
        backgroundColor: '#10b981',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    submitButtonDisabled: {
        backgroundColor: '#9ca3af',
    },
    submitButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
