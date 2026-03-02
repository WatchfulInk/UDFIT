import React, { useEffect, useRef } from "react";
import { Animated, Text, TextInput, TextInputProps, View } from "react-native";

interface AnimationLabelInputProps extends TextInputProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    isRequired?: boolean;
    hasError?: boolean;
}

export default function AnimationLabelInput({
    label,
    value,
    onChangeText,
    isRequired = false,
    hasError = false,
    ...props
}: AnimationLabelInputProps) {
    const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;
    const [isFocused, setIsFocused] = React.useState(false);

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
                className="w-full px-6 py-4 text-base rounded-full"
                style={{
                    borderWidth: 2,
                    borderColor: borderColor,
                }}
                value={value}
                onChangeText={onChangeText}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                {...props}
            />
        </View>
    );
}
