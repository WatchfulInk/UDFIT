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
import { Picker } from '@react-native-picker/picker';
import { apiService, Ingrediente, CrearIngrediente } from '@/services/api';

const TIPOS_INGREDIENTE = [
    { value: 'proteina', label: 'Proteína', icon: 'barbell', color: '#ef4444' },
    { value: 'carbohidrato', label: 'Carbohidrato', icon: 'flame', color: '#f59e0b' },
    { value: 'grasa', label: 'Grasa', icon: 'water', color: '#8b5cf6' },
    { value: 'vegetal', label: 'Vegetal', icon: 'leaf', color: '#10b981' },
    { value: 'fruta', label: 'Fruta', icon: 'nutrition', color: '#ec4899' },
    { value: 'lacteo', label: 'Lácteo', icon: 'ice-cream', color: '#3b82f6' },
    { value: 'otro', label: 'Otro', icon: 'ellipse', color: '#6b7280' },
];

export default function EditarIngrediente() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [ingrediente, setIngrediente] = useState<Ingrediente | null>(null);
    const [formData, setFormData] = useState<CrearIngrediente>({
        nombre: '',
        calorias: 0,
        porcion: '',
        tipo: 'proteina',
    });

    useEffect(() => {
        cargarIngrediente();
    }, []);

    const cargarIngrediente = async () => {
        try {
            setLoading(true);
            const data = await apiService.getIngrediente(Number(id));
            setIngrediente(data);
            setFormData({
                nombre: data.nombre,
                calorias: data.calorias,
                porcion: data.porcion,
                tipo: data.tipo,
            });
        } catch (error) {
            console.error('Error cargando ingrediente:', error);
            Alert.alert('Error', 'No se pudo cargar el ingrediente');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!formData.nombre.trim()) {
            Alert.alert('Error', 'El nombre del ingrediente es requerido');
            return;
        }

        if (formData.calorias <= 0) {
            Alert.alert('Error', 'Las calorías deben ser un número positivo');
            return;
        }

        if (!formData.porcion.trim()) {
            Alert.alert('Error', 'La porción es requerida');
            return;
        }

        try {
            setSaving(true);
            await apiService.actualizarIngrediente(Number(id), {
                nombre: formData.nombre.trim(),
                calorias: formData.calorias,
                porcion: formData.porcion.trim(),
                tipo: formData.tipo,
            });

            Alert.alert('Éxito', 'Ingrediente actualizado correctamente', [
                {
                    text: 'OK',
                    onPress: () => router.back(),
                },
            ]);
        } catch (error: any) {
            console.error('Error actualizando ingrediente:', error);
            Alert.alert('Error', 'No se pudo actualizar el ingrediente');
        } finally {
            setSaving(false);
        }
    };

    const getTipoSeleccionado = () => {
        return TIPOS_INGREDIENTE.find((t) => t.value === formData.tipo) || TIPOS_INGREDIENTE[0];
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#10b981" />
                <Text style={styles.loadingText}>Cargando ingrediente...</Text>
            </View>
        );
    }

    const tipoSeleccionado = getTipoSeleccionado();

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Editar Ingrediente</Text>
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
                            placeholder="Ej: Pechuga de Pollo"
                            value={formData.nombre}
                            onChangeText={(text) => setFormData({ ...formData, nombre: text })}
                        />
                    </View>

                    {/* Tipo */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Tipo <Text style={styles.required}>*</Text>
                        </Text>
                        <View style={styles.pickerContainer}>
                            <Ionicons
                                name={tipoSeleccionado.icon as any}
                                size={20}
                                color={tipoSeleccionado.color}
                                style={styles.pickerIcon}
                            />
                            <Picker
                                selectedValue={formData.tipo}
                                onValueChange={(value) => setFormData({ ...formData, tipo: value })}
                                style={styles.picker}
                            >
                                {TIPOS_INGREDIENTE.map((tipo) => (
                                    <Picker.Item
                                        key={tipo.value}
                                        label={tipo.label}
                                        value={tipo.value}
                                    />
                                ))}
                            </Picker>
                        </View>
                    </View>

                    {/* Porción */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Porción <Text style={styles.required}>*</Text>
                        </Text>
                        <View style={styles.inputWithIcon}>
                            <Ionicons
                                name="scale-outline"
                                size={20}
                                color="#6b7280"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={[styles.input, styles.inputWithPadding]}
                                placeholder="Ej: 100g, 1 taza, 1 pieza"
                                value={formData.porcion}
                                onChangeText={(text) => setFormData({ ...formData, porcion: text })}
                            />
                        </View>
                    </View>

                    {/* Calorías */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Calorías <Text style={styles.required}>*</Text>
                        </Text>
                        <View style={styles.inputWithIcon}>
                            <Ionicons
                                name="flame"
                                size={20}
                                color="#ef4444"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={[styles.input, styles.inputWithPadding]}
                                placeholder="165"
                                value={String(formData.calorias)}
                                onChangeText={(text) =>
                                    setFormData({
                                        ...formData,
                                        calorias: parseFloat(text) || 0,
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
    pickerContainer: {
        position: 'relative',
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    pickerIcon: {
        position: 'absolute',
        left: 12,
        zIndex: 1,
    },
    picker: {
        flex: 1,
        paddingLeft: 40,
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
