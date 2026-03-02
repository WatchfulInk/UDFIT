import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { apiService } from '@/services/api';

const TIPOS_INGREDIENTE = [
    { value: 'proteina', label: 'Proteína', icon: 'barbell', color: '#ef4444' },
    { value: 'carbohidrato', label: 'Carbohidrato', icon: 'flame', color: '#f59e0b' },
    { value: 'grasa', label: 'Grasa', icon: 'water', color: '#8b5cf6' },
    { value: 'vegetal', label: 'Vegetal', icon: 'leaf', color: '#10b981' },
    { value: 'fruta', label: 'Fruta', icon: 'nutrition', color: '#ec4899' },
    { value: 'lacteo', label: 'Lácteo', icon: 'ice-cream', color: '#3b82f6' },
    { value: 'otro', label: 'Otro', icon: 'ellipse', color: '#6b7280' },
];

export default function CrearIngrediente() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        calorias: '',
        porcion: '',
        tipo: 'proteina',
    });

    const tipoSeleccionado = TIPOS_INGREDIENTE.find((t) => t.value === formData.tipo);

    const handleSubmit = async () => {
        // Validación
        if (!formData.nombre.trim()) {
            Alert.alert('Error', 'El nombre del ingrediente es requerido');
            return;
        }

        if (!formData.calorias.trim()) {
            Alert.alert('Error', 'Las calorías son requeridas');
            return;
        }

        if (!formData.porcion.trim()) {
            Alert.alert('Error', 'La porción es requerida');
            return;
        }

        const calorias = parseFloat(formData.calorias);
        if (isNaN(calorias) || calorias < 0) {
            Alert.alert('Error', 'Las calorías deben ser un número válido');
            return;
        }

        try {
            setLoading(true);
            await apiService.crearIngrediente({
                nombre: formData.nombre.trim(),
                calorias: calorias,
                porcion: formData.porcion.trim(),
                tipo: formData.tipo,
            });

            Alert.alert('Éxito', 'Ingrediente creado correctamente', [
                {
                    text: 'OK',
                    onPress: () => router.back(),
                },
            ]);
        } catch (error: any) {
            console.error('Error creando ingrediente:', error);
            Alert.alert('Error', 'No se pudo crear el ingrediente. Intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Crear Ingrediente</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content}>
                {/* Info Card */}
                <View style={styles.infoCard}>
                    <Ionicons name="information-circle" size={24} color="#3b82f6" />
                    <Text style={styles.infoText}>
                        Complete todos los datos del nuevo ingrediente. Todos los campos son obligatorios.
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Nombre */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Nombre del Ingrediente <Text style={styles.required}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Pechuga de pollo"
                            value={formData.nombre}
                            onChangeText={(text) => setFormData({ ...formData, nombre: text })}
                            maxLength={255}
                        />
                    </View>

                    {/* Tipo */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Tipo <Text style={styles.required}>*</Text>
                        </Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={formData.tipo}
                                onValueChange={(value) => setFormData({ ...formData, tipo: value })}
                                style={styles.picker}
                            >
                                {TIPOS_INGREDIENTE.map((tipo) => (
                                    <Picker.Item key={tipo.value} label={tipo.label} value={tipo.value} />
                                ))}
                            </Picker>
                        </View>
                        {tipoSeleccionado && (
                            <View
                                style={[
                                    styles.tipoPreview,
                                    { backgroundColor: tipoSeleccionado.color + '20' },
                                ]}
                            >
                                <Ionicons
                                    name={tipoSeleccionado.icon as any}
                                    size={20}
                                    color={tipoSeleccionado.color}
                                />
                                <Text
                                    style={[styles.tipoPreviewText, { color: tipoSeleccionado.color }]}
                                >
                                    {tipoSeleccionado.label}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Porción */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Porción <Text style={styles.required}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: 100g, 1 taza, 1 unidad"
                            value={formData.porcion}
                            onChangeText={(text) => setFormData({ ...formData, porcion: text })}
                            maxLength={100}
                        />
                        <Text style={styles.helperText}>
                            Especifica la cantidad de referencia (gramos, tazas, unidades, etc.)
                        </Text>
                    </View>

                    {/* Calorías */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Calorías por Porción <Text style={styles.required}>*</Text>
                        </Text>
                        <View style={styles.inputWithIcon}>
                            <Ionicons name="flame" size={20} color="#ef4444" style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, styles.inputWithPadding]}
                                placeholder="165"
                                value={formData.calorias}
                                onChangeText={(text) => setFormData({ ...formData, calorias: text })}
                                keyboardType="decimal-pad"
                            />
                            <Text style={styles.inputSuffix}>kcal</Text>
                        </View>
                    </View>

                    {/* Preview Card */}
                    {formData.nombre.trim() && tipoSeleccionado && (
                        <View style={styles.previewCard}>
                            <Text style={styles.previewTitle}>Vista Previa</Text>
                            <View style={styles.previewContent}>
                                <View
                                    style={[
                                        styles.previewIcon,
                                        { backgroundColor: tipoSeleccionado.color + '20' },
                                    ]}
                                >
                                    <Ionicons
                                        name={tipoSeleccionado.icon as any}
                                        size={28}
                                        color={tipoSeleccionado.color}
                                    />
                                </View>
                                <View style={styles.previewInfo}>
                                    <Text style={styles.previewNombre}>{formData.nombre}</Text>
                                    <View style={styles.previewDetails}>
                                        {formData.porcion.trim() && (
                                            <View style={styles.previewDetail}>
                                                <Ionicons
                                                    name="scale-outline"
                                                    size={14}
                                                    color="#6b7280"
                                                />
                                                <Text style={styles.previewDetailText}>
                                                    {formData.porcion}
                                                </Text>
                                            </View>
                                        )}
                                        {formData.calorias.trim() && (
                                            <View style={styles.previewDetail}>
                                                <Ionicons name="flame-outline" size={14} color="#ef4444" />
                                                <Text style={styles.previewDetailText}>
                                                    {formData.calorias} kcal
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                    <View
                                        style={[
                                            styles.tipoBadge,
                                            { backgroundColor: tipoSeleccionado.color + '20' },
                                        ]}
                                    >
                                        <Text
                                            style={[styles.tipoBadgeText, { color: tipoSeleccionado.color }]}
                                        >
                                            {tipoSeleccionado.label}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Submit Button */}
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Ionicons name="checkmark-circle" size={24} color="white" />
                                <Text style={styles.submitButtonText}>Crear Ingrediente</Text>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: '#f59e0b',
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
    infoCard: {
        flexDirection: 'row',
        backgroundColor: '#dbeafe',
        padding: 16,
        margin: 20,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#3b82f6',
    },
    infoText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 14,
        color: '#1e40af',
        lineHeight: 20,
    },
    form: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    inputGroup: {
        marginBottom: 24,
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
    helperText: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 4,
    },
    pickerContainer: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        overflow: 'hidden',
    },
    picker: {
        height: 50,
    },
    tipoPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 8,
        marginTop: 8,
    },
    tipoPreviewText: {
        fontSize: 14,
        fontWeight: '600',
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
        flex: 1,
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
    previewCard: {
        backgroundColor: '#f0fdf4',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#86efac',
    },
    previewTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#15803d',
        marginBottom: 12,
    },
    previewContent: {
        flexDirection: 'row',
        backgroundColor: 'white',
        padding: 12,
        borderRadius: 8,
    },
    previewIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    previewInfo: {
        flex: 1,
    },
    previewNombre: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 8,
    },
    previewDetails: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 8,
    },
    previewDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    previewDetailText: {
        fontSize: 13,
        color: '#6b7280',
    },
    tipoBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    tipoBadgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    submitButton: {
        backgroundColor: '#f59e0b',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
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
