import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    Alert,
    ActivityIndicator,
    Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiService, Ingrediente } from '@/services/api';

interface IngredienteSeleccionado {
    ingrediente: Ingrediente;
    porcion_total: string;
    calorias_totales: string;
    descripcion: string;
}

export default function CrearPlatillo() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [ingredientesDisponibles, setIngredientesDisponibles] = useState<Ingrediente[]>([]);
    const [ingredientesSeleccionados, setIngredientesSeleccionados] = useState<IngredienteSeleccionado[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalIngrediente, setModalIngrediente] = useState<{
        ingrediente: Ingrediente;
        index?: number;
    } | null>(null);
    const [formIngrediente, setFormIngrediente] = useState({
        porcion_total: '',
        calorias_totales: '',
        descripcion: '',
    });
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        calorias_totales: '',
    });

    useEffect(() => {
        cargarIngredientes();
    }, []);

    const cargarIngredientes = async () => {
        try {
            const data = await apiService.getIngredientes();
            setIngredientesDisponibles(data);
        } catch (error) {
            console.error('Error cargando ingredientes:', error);
        }
    };

    const abrirModalIngrediente = (ingrediente: Ingrediente, index?: number) => {
        const existente = index !== undefined ? ingredientesSeleccionados[index] : null;
        setModalIngrediente({ ingrediente, index });
        setFormIngrediente({
            porcion_total: existente?.porcion_total || ingrediente.porcion,
            calorias_totales: existente?.calorias_totales || String(ingrediente.calorias),
            descripcion: existente?.descripcion || '',
        });
        setModalVisible(true);
    };

    const agregarIngrediente = () => {
        if (!modalIngrediente) return;

        if (!formIngrediente.porcion_total.trim() || !formIngrediente.calorias_totales.trim()) {
            Alert.alert('Error', 'Porción y calorías son requeridas');
            return;
        }

        const calorias = parseFloat(formIngrediente.calorias_totales);
        if (isNaN(calorias) || calorias < 0) {
            Alert.alert('Error', 'Las calorías deben ser un número válido');
            return;
        }

        const nuevoIngrediente: IngredienteSeleccionado = {
            ingrediente: modalIngrediente.ingrediente,
            porcion_total: formIngrediente.porcion_total.trim(),
            calorias_totales: formIngrediente.calorias_totales.trim(),
            descripcion: formIngrediente.descripcion.trim(),
        };

        if (modalIngrediente.index !== undefined) {
            // Editar existente
            const nuevos = [...ingredientesSeleccionados];
            nuevos[modalIngrediente.index] = nuevoIngrediente;
            setIngredientesSeleccionados(nuevos);
        } else {
            // Agregar nuevo
            setIngredientesSeleccionados([...ingredientesSeleccionados, nuevoIngrediente]);
        }

        setModalVisible(false);
        setModalIngrediente(null);
    };

    const eliminarIngrediente = (index: number) => {
        Alert.alert('Confirmar', '¿Eliminar este ingrediente del platillo?', [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Eliminar',
                style: 'destructive',
                onPress: () => {
                    const nuevos = ingredientesSeleccionados.filter((_, i) => i !== index);
                    setIngredientesSeleccionados(nuevos);
                },
            },
        ]);
    };

    const calcularCaloriasTotales = () => {
        return ingredientesSeleccionados.reduce(
            (sum, ing) => sum + parseFloat(ing.calorias_totales),
            0
        );
    };

    const handleSubmit = async () => {
        // Validación
        if (!formData.nombre.trim()) {
            Alert.alert('Error', 'El nombre del platillo es requerido');
            return;
        }

        const caloriasTotales = formData.calorias_totales.trim()
            ? parseFloat(formData.calorias_totales)
            : calcularCaloriasTotales();

        if (isNaN(caloriasTotales) || caloriasTotales <= 0) {
            Alert.alert('Error', 'Las calorías totales deben ser un número positivo');
            return;
        }

        try {
            setLoading(true);
            
            // 1. Crear el platillo
            const platillo = await apiService.crearPlatillo({
                nombre: formData.nombre.trim(),
                descripcion: formData.descripcion.trim() || undefined,
                calorias_totales: caloriasTotales,
            });

            // 2. Agregar los ingredientes al platillo
            for (const ing of ingredientesSeleccionados) {
                await apiService.agregarIngredienteAPlatillo({
                    platillo: platillo.id,
                    ingrediente: ing.ingrediente.id,
                    descripcion: ing.descripcion || undefined,
                    calorias_totales: parseFloat(ing.calorias_totales),
                    porcion_total: ing.porcion_total,
                });
            }

            Alert.alert('Éxito', 'Platillo creado correctamente con sus ingredientes', [
                {
                    text: 'OK',
                    onPress: () => router.back(),
                },
            ]);
        } catch (error: any) {
            console.error('Error creando platillo:', error);
            Alert.alert('Error', 'No se pudo crear el platillo. Intenta nuevamente.');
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
                <Text style={styles.headerTitle}>Crear Platillo</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content}>
                {/* Info Card */}
                <View style={styles.infoCard}>
                    <Ionicons name="information-circle" size={24} color="#3b82f6" />
                    <Text style={styles.infoText}>
                        Agrega ingredientes existentes al platillo. Las calorías se calcularán automáticamente.
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Nombre */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Nombre del Platillo <Text style={styles.required}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Ensalada César con Pollo"
                            value={formData.nombre}
                            onChangeText={(text) => setFormData({ ...formData, nombre: text })}
                            maxLength={255}
                        />
                    </View>

                    {/* Descripción */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Descripción (opcional)</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe el platillo..."
                            value={formData.descripcion}
                            onChangeText={(text) => setFormData({ ...formData, descripcion: text })}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>

                    {/* Ingredientes */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Ingredientes</Text>
                            <TouchableOpacity
                                onPress={() => setModalVisible(true)}
                                style={styles.addButton}
                            >
                                <Ionicons name="add-circle" size={28} color="#10b981" />
                            </TouchableOpacity>
                        </View>

                        {ingredientesSeleccionados.map((item, index) => (
                            <View key={index} style={styles.ingredienteItem}>
                                <View style={styles.ingredienteIconMini}>
                                    <Ionicons name="nutrition" size={20} color="#10b981" />
                                </View>
                                <View style={styles.ingredienteInfo}>
                                    <Text style={styles.ingredienteNombre}>
                                        {item.ingrediente.nombre}
                                    </Text>
                                    <View style={styles.ingredienteStats}>
                                        <View style={styles.stat}>
                                            <Ionicons name="scale-outline" size={14} color="#6b7280" />
                                            <Text style={styles.ingredienteDetalle}>
                                                {item.porcion_total}
                                            </Text>
                                        </View>
                                        <View style={styles.stat}>
                                            <Ionicons name="flame" size={14} color="#ef4444" />
                                            <Text style={styles.ingredienteDetalle}>
                                                {item.calorias_totales} kcal
                                            </Text>
                                        </View>
                                    </View>
                                    {item.descripcion && (
                                        <Text style={styles.ingredienteDescripcion}>
                                            {item.descripcion}
                                        </Text>
                                    )}
                                </View>
                                <View style={styles.ingredienteActions}>
                                    <TouchableOpacity
                                        style={styles.actionIconButton}
                                        onPress={() =>
                                            abrirModalIngrediente(item.ingrediente, index)
                                        }
                                    >
                                        <Ionicons name="create-outline" size={22} color="#3b82f6" />
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={styles.actionIconButton}
                                        onPress={() => eliminarIngrediente(index)}
                                    >
                                        <Ionicons name="trash-outline" size={22} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}

                        {ingredientesSeleccionados.length === 0 && (
                            <View style={styles.emptyIngredientes}>
                                <Ionicons name="restaurant-outline" size={48} color="#d1d5db" />
                                <Text style={styles.emptyText}>
                                    Toca + para agregar ingredientes
                                </Text>
                            </View>
                        )}

                        {ingredientesSeleccionados.length > 0 && (
                            <View style={styles.totalCaloriasCard}>
                                <Ionicons name="calculator" size={20} color="#10b981" />
                                <Text style={styles.totalCaloriasLabel}>
                                    Calorías Calculadas:
                                </Text>
                                <Text style={styles.totalCaloriasValue}>
                                    {calcularCaloriasTotales()} kcal
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Calorías manuales (opcional) */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>
                            Calorías Totales (opcional - se calculan automáticamente)
                        </Text>
                        <View style={styles.inputWithIcon}>
                            <Ionicons name="flame" size={20} color="#ef4444" style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, styles.inputWithPadding]}
                                placeholder={String(calcularCaloriasTotales())}
                                value={formData.calorias_totales}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, calorias_totales: text })
                                }
                                keyboardType="decimal-pad"
                            />
                            <Text style={styles.inputSuffix}>kcal</Text>
                        </View>
                        <Text style={styles.helperText}>
                            Deja vacío para usar el cálculo automático
                        </Text>
                    </View>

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
                                <Text style={styles.submitButtonText}>Crear Platillo</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Modal para seleccionar/editar ingrediente */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {modalIngrediente?.index !== undefined
                                    ? 'Editar Ingrediente'
                                    : 'Seleccionar Ingrediente'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close-circle" size={28} color="#6b7280" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalScroll}>
                            {!modalIngrediente && (
                                <>
                                    <Text style={styles.modalSubtitle}>
                                        Toca un ingrediente para agregarlo
                                    </Text>
                                    {ingredientesDisponibles.map((ing) => (
                                        <TouchableOpacity
                                            key={ing.id}
                                            style={styles.ingredienteOption}
                                            onPress={() => abrirModalIngrediente(ing)}
                                        >
                                            <View>
                                                <Text style={styles.optionNombre}>{ing.nombre}</Text>
                                                <Text style={styles.optionDetalle}>
                                                    {ing.porcion} • {ing.calorias} kcal • {ing.tipo}
                                                </Text>
                                            </View>
                                            <Ionicons name="add" size={24} color="#10b981" />
                                        </TouchableOpacity>
                                    ))}
                                </>
                            )}

                            {modalIngrediente && (
                                <>
                                    <Text style={styles.modalSubtitle}>
                                        {modalIngrediente.ingrediente.nombre}
                                    </Text>
                                    <View style={styles.modalForm}>
                                        <View style={styles.inputGroup}>
                                            <Text style={styles.label}>
                                                Porción <Text style={styles.required}>*</Text>
                                            </Text>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="Ej: 150g, 1 taza"
                                                value={formIngrediente.porcion_total}
                                                onChangeText={(text) =>
                                                    setFormIngrediente({
                                                        ...formIngrediente,
                                                        porcion_total: text,
                                                    })
                                                }
                                            />
                                        </View>
                                        <View style={styles.inputGroup}>
                                            <Text style={styles.label}>
                                                Calorías <Text style={styles.required}>*</Text>
                                            </Text>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="165"
                                                value={formIngrediente.calorias_totales}
                                                onChangeText={(text) =>
                                                    setFormIngrediente({
                                                        ...formIngrediente,
                                                        calorias_totales: text,
                                                    })
                                                }
                                                keyboardType="decimal-pad"
                                            />
                                        </View>
                                        <View style={styles.inputGroup}>
                                            <Text style={styles.label}>Descripción (opcional)</Text>
                                            <TextInput
                                                style={[styles.input, styles.textArea]}
                                                placeholder="Notas adicionales..."
                                                value={formIngrediente.descripcion}
                                                onChangeText={(text) =>
                                                    setFormIngrediente({
                                                        ...formIngrediente,
                                                        descripcion: text,
                                                    })
                                                }
                                                multiline
                                                numberOfLines={3}
                                            />
                                        </View>
                                        <TouchableOpacity
                                            style={styles.modalButton}
                                            onPress={agregarIngrediente}
                                        >
                                            <Ionicons name="checkmark" size={24} color="white" />
                                            <Text style={styles.modalButtonText}>
                                                {modalIngrediente.index !== undefined
                                                    ? 'Actualizar'
                                                    : 'Agregar'}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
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
    textArea: {
        minHeight: 100,
        paddingTop: 12,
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
    helperText: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 4,
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    addButton: {
        padding: 4,
    },
    ingredienteItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: 14,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    ingredienteIconMini: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#d1fae5',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    ingredienteInfo: {
        flex: 1,
    },
    ingredienteNombre: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1f2937',
        marginBottom: 4,
    },
    ingredienteStats: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 4,
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ingredienteDetalle: {
        fontSize: 13,
        color: '#6b7280',
        fontWeight: '500',
    },
    ingredienteDescripcion: {
        fontSize: 12,
        color: '#9ca3af',
        fontStyle: 'italic',
        marginTop: 2,
    },
    ingredienteActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionIconButton: {
        padding: 6,
        borderRadius: 6,
        backgroundColor: '#f9fafb',
    },
    emptyIngredientes: {
        alignItems: 'center',
        paddingVertical: 40,
        backgroundColor: '#f9fafb',
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#e5e7eb',
        borderStyle: 'dashed',
    },
    emptyText: {
        fontSize: 14,
        color: '#9ca3af',
        marginTop: 8,
    },
    totalCaloriasCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#d1fae5',
        padding: 12,
        borderRadius: 8,
        marginTop: 8,
        gap: 8,
    },
    totalCaloriasLabel: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: '#065f46',
    },
    totalCaloriasValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#10b981',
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
        backgroundColor: '#d1fae5',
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
        marginBottom: 4,
    },
    previewDescripcion: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 8,
    },
    previewCalorias: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    previewCaloriasText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#dc2626',
    },
    submitButton: {
        backgroundColor: '#10b981',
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
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    modalSubtitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        padding: 16,
    },
    modalScroll: {
        maxHeight: 500,
    },
    modalForm: {
        padding: 16,
    },
    ingredienteOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    optionNombre: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    optionDetalle: {
        fontSize: 13,
        color: '#6b7280',
    },
    modalButton: {
        backgroundColor: '#10b981',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        borderRadius: 8,
        gap: 8,
        marginTop: 8,
    },
    modalButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
