import React from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'outline';
}

export default function Button({ title, variant = 'primary', ...props }: ButtonProps) {
    const getVariantStyles = () => {
        switch (variant) {
            case 'primary':
                return 'bg-[#5A8D6D] border-2 border-[#5A8D6D]';
            case 'secondary':
                return 'bg-black border-2 border-black';
            case 'outline':
                return 'bg-white border-2 border-black';
            default:
                return 'bg-[#5A8D6D] border-2 border-[#5A8D6D]';
        }
    };

    const getTextStyles = () => {
        switch (variant) {
            case 'outline':
                return 'text-black';
            default:
                return 'text-white';
        }
    };

    return (
        <TouchableOpacity
            className={`w-full py-4 px-6 rounded-full items-center justify-center ${getVariantStyles()}`}
            {...props}
        >
            <Text className={`text-lg font-semibold ${getTextStyles()}`}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}
