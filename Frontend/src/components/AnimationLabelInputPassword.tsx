import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Text, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";

interface AnimationLabelInputPasswordProps extends Omit<TextInputProps, "secureTextEntry"> {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    isRequired?: boolean;
    hasError?: boolean;
}

export default function AnimationLabelInputPassword({
    label,
    value,
    onChangeText,
    isRequired = false,
    hasError = false,
    ...props
}: AnimationLabelInputPasswordProps) {
    const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;
    const [isFocused, setIsFocused] = React.useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: isFocused || value ? 1 : 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    }, [isFocused, value]);

    const labelStyle = {
        position: "absolute" as const,
        left: 24,
        top: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [15, -10],
        }),
        fontSize: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [16, 14],
        }),
        color: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: ["#999", "#000"],
        }),
        backgroundColor: "#fff",
        paddingHorizontal: 8,
        zIndex: 1,
    };

    const borderColor = hasError ? "#EF4444" : (isFocused ? "#5A8D6D" : "#d1d5db");

    return (
        <View className="relative">
            <Animated.Text style={labelStyle}>
                {label}
                {isRequired && <Text className="text-red-500"> *</Text>}
            </Animated.Text>
            <TextInput
                className="w-full px-6 py-4 text-base rounded-full pr-14"
                style={{
                    borderWidth: 2,
                    borderColor: borderColor,
                }}
                value={value}
                onChangeText={onChangeText}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                secureTextEntry={!showPassword}
                {...props}
            />
            <TouchableOpacity
                className="absolute right-5 top-4"
                onPress={() => setShowPassword(!showPassword)}
            >
                <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={24}
                    color="#999"
                />
            </TouchableOpacity>
        </View>
    );
}
