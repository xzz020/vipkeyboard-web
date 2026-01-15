'use client';

import { KeyInfo } from "@/src/types/types";
import { Input } from "@chakra-ui/react";
import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import { eventCode2Keycode } from "@/src/libs/keycode";
import { t } from "i18next";

// 导出接口，使组件可被重置
export interface KeyInputRef {
    reset: () => void;
    setKey: (keyInfo: KeyInfo) => void;
}

const KeyInput = forwardRef<KeyInputRef, {onChange: (key: KeyInfo) => void}>(
    ({ onChange }, ref) => {
    
    const inputRef = useRef<HTMLInputElement>(null);
    const [key, setKey] = useState<KeyInfo>({keyName: ''} as KeyInfo);

    // 重置输入框
    const reset = () => {
        setKey({keyName: ''} as KeyInfo);
    };

    // 向父组件公开方法
    useImperativeHandle(ref, () => ({
        reset,
        setKey: (keyInfo: KeyInfo) => {
            setKey(keyInfo);
            // 同时触发onChange回调，保持一致性
            onChange(keyInfo);
        }
    }), [onChange]);
    
    useEffect(() => {
        console.log("KeyInput: key", key);
    }, [key]);

    // 特殊键映射表
    const specialKeyMap: Record<string, string> = {
        'Space': 'SPACE',
        ' ': 'SPACE',
        'Tab': 'TAB',
        'Enter': 'ENTER',
        'Escape': 'ESC',
        'ArrowUp': 'UP',
        'ArrowDown': 'DOWN',
        'ArrowLeft': 'LEFT',
        'ArrowRight': 'RIGHT',
        'Home': 'HOME',
        'End': 'END',
        'PageUp': 'PGUP',
        'PageDown': 'PGDN',
        'Delete': 'DEL',
        'Insert': 'INS',
        'Backspace': 'BKSP'
    };

    const isModifierCode = (code: string) => {
        return [
            'ControlLeft','ControlRight',
            'ShiftLeft','ShiftRight',
            'AltLeft','AltRight',
            'MetaLeft','MetaRight','OSLeft','OSRight'
        ].includes(code);
    };
     const keyDown = (event: KeyboardEvent) => {
    //const keyDown = (event: any) => {
        event.preventDefault(); // 阻止默认行为

        // 忽略仅修饰键
        if (isModifierCode(event.code)) {
            return;
        }

        // 计算显示名称
        let keyName = '';
        if (event.code === 'Space' || event.key === ' ') {
            keyName = 'SPACE';
        } else if (specialKeyMap[event.code]) {
            keyName = specialKeyMap[event.code];
        } else if (specialKeyMap[event.key]) {
            keyName = specialKeyMap[event.key];
        } else if (/^Key[A-Z]$/.test(event.code)) {
            keyName = event.code.replace('Key', '');
        } else if (/^Digit[0-9]$/.test(event.code)) {
            keyName = event.code.replace('Digit', '');
        } else {
            keyName = String(event.key || '').toUpperCase();
        }

        const kc = eventCode2Keycode(event.code);
        if (!kc) {
            // 未能解析，忽略
            return;
        }
        
        const newKey: KeyInfo = {
            index: (key as any).index ?? 0,
            layer: (key as any).layer ?? 0,
            keyValue: (key as any).keyValue ?? 0,
            keyName: keyName,
            lang: (key as any).lang ?? '',
            type: 0x10, // 按键类型与快捷键一致
            code1: 0,
            code2: kc,
            code3: 0,
            fnName1: (key as any).fnName1 ?? '',
            fnType: (key as any).fnType ?? 0,
            fnCode1: (key as any).fnCode1 ?? 0,
            fnCode2: (key as any).fnCode2 ?? 0,
            fnCode3: (key as any).fnCode3 ?? 0,
        };
        setKey(newKey);
        onChange(newKey);
    }
    
    useEffect(() => {
        const currentRef = inputRef.current;
        if (currentRef) {
            // 使用 addEventListener 捕获所有键，包括系统按键
            currentRef.addEventListener('keydown', keyDown as any);
            // 确保获得焦点
            currentRef.focus();
        }
        
        return () => {
            if (currentRef) {
                currentRef.removeEventListener('keydown', keyDown as any);
            }
        }
    }, []);

    return (
        <Input 
            ref={inputRef} 
            value={key?.keyName || ''} 
            height={"3rem"} 
            w={"18rem"} 
            className="keyinput-box" 
            readOnly={true}
            borderColor="#FF9600"
            borderWidth="2px"
            _hover={{ borderColor: "#FF9600" }}
            _focus={{ borderColor: "#FF9600", boxShadow: "0 0 0 1px #FF9600" }}
            onClick={() => inputRef.current?.focus()}
        />
    );
});

// 添加组件显示名称，方便调试
KeyInput.displayName = 'KeyInput';

export default KeyInput;