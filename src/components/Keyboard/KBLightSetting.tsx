"use client";

import { useRef, useState, useEffect, useContext, useMemo } from "react";
import {
  Box,
  Flex,
  Grid,
  Heading,
  Text,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  useColorModeValue,
  SimpleGrid,
  HStack,
  Switch,
  Radio,
  Stack,
  Input,
  Select,
  Checkbox,
  Modal,
  ModalOverlay,
  ModalContent,
  Spinner,
} from "@chakra-ui/react";
import KBKeyboardView from "./KBKeyboardView";
import { MainContext } from "@/src/providers/MainProvider";
import { t } from "i18next";

// 灯光模式类型定义
type LightModeType = {
  id: string;
  lang: string;
  mode: number;
  name: string;
  icon: string;
  isStatic?: boolean;
  supportSpeed?: boolean;
  supportBrightness?: boolean;
  supportDirection?: boolean; // 是否支持方向
  supportSingleColor?: boolean; // 是否支持单色调色板
  category: "dynamic" | "static";
  colorCount?: number;
  brightnessLevels?: number[];
  description: string;
};

function KBLightSetting() {
  const {
    currentLightMode,
    setCurrentLightMode,
    connectedKeyboard,
    lightInfo,
    setLightInfo,
    currentTab,
    currentColor,
    setCurrentColor,
    t,
  } = useContext(MainContext);

 
  const lightModes: LightModeType[] = [
    {
      id: "mode_0",lang: "300",mode: 0x00,name: t("1101"),icon: "●",supportSpeed: true,supportBrightness: true,supportDirection: true,supportSingleColor: true,category: "static",description: "彩虹滚动",
    },
    {
      id: "mode_1",lang: "301",mode: 0x01,name: t("1102"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "dynamic",description: "光谱仪",
    },
    {
      id: "mode_2",lang: "302",mode: 0x02,name: t("1103"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "dynamic",description: "斜向彩虹",
    },
    {
      id: "mode_3",lang: "303",mode: 0x03,name: t("1104"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "潮汐",
    },
    {
      id: "mode_4",lang: "304",mode: 0x04,name: t("1105"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "波光",
    },
    {
      id: "mode_5",lang: "305",mode: 0x05,name: t("1106"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "光谱循环",
    },
    {
      id: "mode_6",lang: "306",mode: 0x06,name: t("1107"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "喷泉",
    },
    {
      id: "mode_7",lang: "307",mode: 0x07,name: t("1108"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "彩虹扩散",
    },
    {
      id: "mode_8",lang: "308",mode: 0x08,name: t("1109"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "看海",
    },
    {
      id: "mode_9",lang: "309",mode: 0x09,name: t("1110"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "单点触控",
    },
    {
      id: "mode_10",lang: "310",mode: 0x0a,name: t("1111"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description:"光谱呼吸",
    },
    {
      id: "mode_11",lang: "311",mode: 0x0b,name: t("1112"),icon: "●",supportSpeed: false,supportBrightness: true,supportSingleColor: true,category: "static",description: "光谱常亮",
    },
    {
      id: "mode_12",lang: "312",mode: 0x0c,name: t("1113"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "彩虹触控",
    },
    {
      id: "mode_13",lang: "313",mode: 0x0d,name: t("1114"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "涟漪触控",
    },
    {
      id: "mode_14",lang: "314",mode: 0x0e,name: t("1115"),icon: "●",supportSpeed: false,supportBrightness: true,supportSingleColor: true,category: "static",description: "钢琴键",
    },
    {
      id: "mode_15",lang: "315",mode: 0x0f,name: t("1116"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "烟花",
    },
    {
      id: "mode_16",lang: "316",mode: 0x10,name: t("1117"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "流星",
    },
    {
      id: "mode_17",lang: "317",mode: 0x11,name: t("1118"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "彩虹涟漪触控",
    },
    {
      id: "mode_18",lang: "318",mode: 0x12,name: t("1119"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "梅花触控",
    },
    {
      id: "mode_19",lang: "319",mode: 0x13,name: t("1120"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "百花",
    },
    {
      id: "mode_20",lang: "320",mode: 0x14,name: t("1121"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "一字放射",
    },
    {
      id: "mode_21",lang: "321",mode: 0x15,name: t("1122"),icon: "●",supportSpeed: true,supportBrightness: true,supportDirection: true,supportSingleColor: true,category: "static",description: "旋转风车",
    },
    {
      id: "mode_22",lang: "322",mode: 0x16,name: t("1123"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "逐行跑马",
    },
    {
      id: "mode_23",lang: "323",mode: 0x17,name: t("1124"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "星光",
    },
    {
      id: "mode_24",lang: "324",mode: 0x18,name: t("1125"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "瀑布",
    },
    {
      id: "mode_25",lang: "325",mode: 0x19,name: t("1126"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "光谱彩带",
    },
    {
      id: "mode_26",lang: "326",mode: 0x1a,name: t("1127"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "落雨",
    },
    {
      id: "mode_27",lang: "327",mode: 0x1b,name: t("1128"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "心跳律动",
    },
    {
      id: "mode_28",lang: "328",mode: 0x1c,name: t("1129"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "极光",
    },
    {
      id: "mode_29",lang: "329",mode: 0x1d,name: t("1130"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "像素排序",
    },
    {
      id: "mode_30",lang: "330",mode: 0x1e,name: t("1131"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "浪花",
    },
    {
      id: "mode_31",lang: "331",mode: 0x1f,name: t("1132"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "螺旋彩虹",
    },
    {
      id: "mode_32",lang: "332",mode: 0x20,name: t("1133"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "环形跑马",
    },
    {
      id: "mode_33",lang: "333",mode: 0x21,name: t("1134"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "魔方旋转",
    },
    {
      id: "mode_34",lang: "334",mode: 0x22,name: t("1135"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "迎宾扩散",
    },
    {
      id: "mode_35",lang: "335",mode: 0x23,name: t("1136"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "彩虹聚拢",
    },
    {
      id: "mode_36",lang: "336",mode: 0x24,name: t("1137"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "蜂巢",
    },
    {
      id: "mode_37",lang: "337",mode: 0x25,name: t("1138"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "闪电",
    },
    {
      id: "mode_38",lang: "338",mode: 0x26,name: t("1139"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "方块汇聚",
    },
    {
      id: "mode_39",lang: "339",mode: 0x27,name: t("1140"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: false,category: "static",description: "音波",
    },
    // {
    //   id: "mode_40",lang: "340",mode: 0xa9,name: t("1141"),icon: "●",supportSpeed: true,supportBrightness: true,supportSingleColor: true,category: "static",description: "波浪",
    // },
    
  ];

  const containerRef = useRef<HTMLDivElement>(null);
  const [keyboardHeight, setKeyboardHeight] = useState("40vh");

  // 状态管理
  const [lightType, setLightType] = useState("backlight"); // 'backlight' 或 'keylight'
  const [selectedMode, setSelectedMode] = useState(currentLightMode); // 默认选中"静态"
  const [speed, setSpeed] = useState(3); // 速度范围1~6，默认中间值
  const [brightness, setBrightness] = useState(255); // 亮度范围0~255，默认中间值
  const [direction, setDirection] = useState("向右");
  const [isCustomColor, setIsCustomColor] = useState(false);
  const [colorPickerPosition, setColorPickerPosition] = useState({
    x: 20,
    y: 30,
  }); // 调色板选择点位置
  const [hueSliderPosition, setHueSliderPosition] = useState(50); // 色相条位置
  const [rgbValues, setRgbValues] = useState({ r: 0, g: 145, b: 255 }); // RGB值
  const [isDragging, setIsDragging] = useState(false); // 是否正在拖拽
  const [dragType, setDragType] = useState<"palette" | "hue" | null>(null); // 拖拽类型
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null); // 选中的预设颜色
  const [suppressPresetOnce, setSuppressPresetOnce] = useState(true); // 首次挂载或设备重连时，清空预设一次
  // 已移除灯效形式切换，仅保留灯效列表与自定义入口
  // 记录两种样式下最近一次选择的基础灯效索引
  const [lastNormalIndex, setLastNormalIndex] = useState<number | null>(null);
  const [lastCustomIndex, setLastCustomIndex] = useState<number | null>(null);
  // 正在下发灯效，避免设备同步覆盖首次点击
  const [isSettingLight, setIsSettingLight] = useState(false);

  // 样式计算
  const bgColor = useColorModeValue(
    "rgba(255, 255, 255, 0.5)",
    "rgba(30, 30, 35, 0.5)"
  );
  const cardBgColor = useColorModeValue(
    "rgba(255, 255, 255, 0.5)",
    "rgba(255, 255, 255, 0.5)"
  );
  const selectedCardBgColor = useColorModeValue(
    "rgb(255, 140, 0)",
    "rgb(255, 140, 0)"
  );
  const textColor = "black"; // 所有文字颜色设为黑色
  const cardTextColor = "black"; // 卡片内文字颜色设为黑色
  const sliderThumbColor = "rgb(255, 140, 0)";
  const sliderTrackColor = useColorModeValue(
    "rgba(255, 255, 255, 0.2)",
    "rgba(255, 255, 255, 0.2)"
  );
  const sliderFilledTrackColor = useColorModeValue(
    "rgb(255, 140, 0)",
    "rgb(255, 140, 0)"
  );

  // 根据窗口大小调整高度
  useEffect(() => {
    const updateHeight = () => {
      setKeyboardHeight("40vh");
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);

    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  // 设备重连时，下一次设备同步只清空一次预设勾选
  useEffect(() => {
    if (connectedKeyboard) {
      setSuppressPresetOnce(true);
    }
  }, [connectedKeyboard]);

  // 从设备同步当前模式、亮度与速度，确保刷新/切换后显示设备上报数据
  useEffect(() => {
    // 如果当前正在下发灯效，跳过设备同步，避免覆盖用户第一次点击的选择
    if (isSettingLight) {
      console.log('[Light] 正在下发灯效，暂缓设备同步');
      return;
    }
    if (!connectedKeyboard) return;
    connectedKeyboard
      .getLightInfo()
      .then((devLight: any) => {
        // 设备上报的模式值，用于恢复当前模式与形式
        if (typeof devLight?.mode === "number") {
          const deviceMode: number = devLight.mode;
          const isCustom = deviceMode >= 128;
          const baseValue = isCustom ? deviceMode - 128 : deviceMode;
          const idx = lightModes.findIndex((m) => m.mode === baseValue);
          if (idx >= 0) {
            setSelectedMode(isCustom ? 128 : idx);
            setCurrentLightMode(idx);
            // 记录设备当前样式下的最近选择
            if (isCustom) {
              setLastCustomIndex(idx);
            } else {
              setLastNormalIndex(idx);
            }
            console.log(
              `[Light] 设备上报模式: ${deviceMode} -> 样式=${isCustom ? "custom" : "normal"}, 基础mode=${baseValue}, index=${idx}`
            );
          } else {
            console.warn(
              `[Light] 未找到匹配的基础mode=${baseValue}，保持当前选择`
            );
          }
        }

        if (typeof devLight?.brightness === "number") {
          setBrightness(devLight.brightness);
        }
        if (typeof devLight?.speed === "number") {
          setSpeed(devLight.speed);
        }
        // 同步设备的颜色相关状态：colorValue，并尽量恢复预设
        if (typeof devLight?.colorValue === "number") {
          const hex = `#${devLight.colorValue
            .toString(16)
            .padStart(6, "0")
            .toUpperCase()}`;
          setCurrentColor(hex);
          const rgb = hexToRgb(hex);
          if (rgb) setRgbValues(rgb);
        }

        // 优先使用上下文中保存的lightInfo（切页返回时可记忆）
        const savedInfo = Array.isArray(lightInfo)
          ? lightInfo[currentLightMode]
          : null;
        if (savedInfo) {
          if (suppressPresetOnce) {
            // 刷新/重连场景：不设置预设勾选，只同步 isCustomColor
            setIsCustomColor(savedInfo.colorful === 1);
          } else {
            if (savedInfo.colorful === 1) {
              setSelectedPreset(8);
              setIsCustomColor(true);
            } else if (typeof savedInfo.colorIndex === "number") {
              setSelectedPreset(savedInfo.colorIndex);
              setIsCustomColor(false);
            } else {
              setSelectedPreset(8);
              setIsCustomColor(true);
            }
          }
          return;
        }

        // 其次使用设备上报的colorful/colorIndex
        if (typeof devLight?.colorful === "number") {
          if (suppressPresetOnce) {
            // 刷新/重连场景：不设置预设勾选，只同步 isCustomColor
            setIsCustomColor(devLight.colorful === 1);
          } else {
            if (devLight.colorful === 1) {
              setSelectedPreset(8);
              setIsCustomColor(true);
            } else if (typeof devLight?.colorIndex === "number") {
              setSelectedPreset(devLight.colorIndex);
              setIsCustomColor(false);
            } else {
              setSelectedPreset(8);
              setIsCustomColor(true);
            }
          }
        } else {
          // 缺省情况：默认彩色
          if (suppressPresetOnce) {
            // 刷新/重连场景：不设置预设勾选，只同步 isCustomColor
            setIsCustomColor(true);
          } else {
            setSelectedPreset(8);
            setIsCustomColor(true);
          }
        }
      })
      .catch((error: any) => {
        console.error("同步设备灯光信息失败:", error);
      });
  }, [connectedKeyboard, currentLightMode, isSettingLight]);

  // 在进入灯效页时（currentTab变为 kb-light）且处于刷新/重连会话下，清空一次预设勾选
  useEffect(() => {
    if (currentTab === "kb-light") {
      setSelectedPreset(null);
    } else {
      setSelectedPreset(null);
    }
  }, [currentTab, suppressPresetOnce]);

  // 切页返回到灯效时，根据上下文中的lightInfo恢复预设颜色勾选与颜色值
  useEffect(() => {
    const info = Array.isArray(lightInfo) ? lightInfo[currentLightMode] : null;
    if (!info) return;
    if (typeof info.colorValue === "number") {
      const hex = `#${info.colorValue
        .toString(16)
        .padStart(6, "0")
        .toUpperCase()}`;
      setCurrentColor(hex);
      const rgb = hexToRgb(hex);
      if (rgb) setRgbValues(rgb);
    }
    if (!suppressPresetOnce) {
      // 同一会话内切回：正常回填
      if (info.colorful === 1) {
        setSelectedPreset(8);
        setIsCustomColor(true);
      } else if (typeof info.colorIndex === "number") {
        setSelectedPreset(info.colorIndex);
        setIsCustomColor(false);
      }
    }
  }, [lightInfo, currentLightMode, currentTab, suppressPresetOnce]);

  // 计算设备模式值：普通用 LightModeType.mode，自定义为 base + 128
  const computeDeviceModeValue = (
    modeIndex: number,
    style: 'normal' | 'custom' = 'normal'
  ) => {
    const baseModeValue = lightModes[modeIndex]?.mode ?? modeIndex;
    const final = style === 'custom' ? baseModeValue + 128 : baseModeValue;
    return final;
  };

  // 处理灯光模式选择（支持样式覆盖）
  const handleLightMode = async (modeIndex: number, styleOverride?: 'normal' | 'custom') => {
    const usedStyle = styleOverride ?? 'normal';
    // UI 选中：自定义模式用 128 作为标记，其它使用具体索引
    setSelectedMode(usedStyle === 'custom' ? 128 : modeIndex);
    // 上下文用于索引 lightInfo：保持为基础灯效索引
    setCurrentLightMode(modeIndex);

    // 切换灯效后，预设颜色默认选择为“彩色”
    const defaultPresetIndex = 8; // 混彩索引
    setSelectedPreset(defaultPresetIndex);
    setIsCustomColor(true);

    if (connectedKeyboard) {
      try {
        const finalMode = computeDeviceModeValue(modeIndex, usedStyle);
        console.log(
          `[Light] 下发 mode=${finalMode} (形式=${usedStyle}, 基础mode=${lightModes[modeIndex]?.mode}, index=${modeIndex})`
        );
        // 创建新的灯光信息对象
        const newLightInfo: any = {
          name: `Light${modeIndex}`,
          lang: "",
          status: 1, // 开启状态
          type: lightType === "backlight" ? 0 : 1, // 0=背光, 1=键光
          mode: finalMode, // 按灯效形式计算后的模式值
          brightness: brightness, // 亮度 0-255
          speed: speed, // 速度 1-6
          direction: direction === "向右" ? 0 : 1, // 方向 0=向右, 1=向左
          colorful: 1, // 切换灯效后默认彩色
          colorValue: parseInt(currentColor.replace("#", ""), 16), // 颜色值
          colorIndex: defaultPresetIndex, // 预设颜色索引（彩色）
          lockWin: 0,
          lockAltF4: 0,
          lockAltTab: 0,
        };

        // 更新lightInfo数组
        const updatedLightInfo = [...lightInfo];
        if (updatedLightInfo[modeIndex]) {
          updatedLightInfo[modeIndex] = {
            ...updatedLightInfo[modeIndex],
            ...newLightInfo,
            colorful: 1,
            colorIndex: defaultPresetIndex,
          };
        } else {
          updatedLightInfo[modeIndex] = newLightInfo;
        }
        setLightInfo(updatedLightInfo);

        // 发送到设备
        setIsSettingLight(true);
        await connectedKeyboard.setLightInfo(newLightInfo);
        setIsSettingLight(false);
        // 更新两种样式下的最近选择
        if (usedStyle === 'custom') {
          setLastCustomIndex(modeIndex);
        } else {
          setLastNormalIndex(modeIndex);
        }
      } catch (error) {
        console.error("设置灯光模式失败:", error);
        setIsSettingLight(false);
      }
    }
  };

  // 处理亮度调节
  const handleBrightness = async (value: number) => {
    setBrightness(value);

    if (connectedKeyboard) {
      try {
        setIsSettingLight(true);

        // 创建更新的灯光信息
        const updatedLightInfo = lightInfo.map((item: any, index: number) =>
          index === currentLightMode
            ? {
                ...item,
                brightness: value,
              }
            : item
        );

        setLightInfo(updatedLightInfo);

        // 发送到设备
        if (updatedLightInfo[currentLightMode]) {
          await connectedKeyboard.setLightInfo(updatedLightInfo[currentLightMode]);
        }

        console.log("设置亮度:", value);
        setIsSettingLight(false);
      } catch (error) {
        console.error("设置亮度失败:", error);
        setIsSettingLight(false);
      }
    }
  };

  // 处理速度调节
  const handleSpeed = async (value: number) => {
    setSpeed(value);

    if (connectedKeyboard) {
      try {
        setIsSettingLight(true);

        // 创建更新的灯光信息
        const updatedLightInfo = lightInfo.map((item: any, index: number) =>
          index === currentLightMode
            ? {
                ...item,
                speed: value,
              }
            : item
        );

        setLightInfo(updatedLightInfo);

        // 发送到设备
        if (updatedLightInfo[currentLightMode]) {
          await connectedKeyboard.setLightInfo(updatedLightInfo[currentLightMode]);
        }

        console.log("设置速度:", value);
        setIsSettingLight(false);
      } catch (error) {
        console.error("设置速度失败:", error);
        setIsSettingLight(false);
      }
    }
  };

  // 处理方向变化
  const handleDirectionChange = async (newDirection: string) => {
    setDirection(newDirection);

    if (connectedKeyboard) {
      try {
        setIsSettingLight(true);

        // 创建更新的灯光信息
        const updatedLightInfo = lightInfo.map((item: any, index: number) =>
          index === currentLightMode
            ? {
                ...item,
                direction: newDirection === "向右" ? 0 : 1,
              }
            : item
        );

        setLightInfo(updatedLightInfo);

        // 发送到设备
        if (updatedLightInfo[currentLightMode]) {
          await connectedKeyboard.setLightInfo(updatedLightInfo[currentLightMode]);
        }

        console.log("设置方向:", newDirection);
        setIsSettingLight(false);
      } catch (error) {
        console.error("设置方向失败:", error);
        setIsSettingLight(false);
      }
    }
  };

  // 处理颜色变化
  const handleColorChange = (newColor: string, presetIndex?: number) => {
    setCurrentColor(newColor);
    if (presetIndex !== undefined) {
      setSelectedPreset(presetIndex);
    } else {
      setSelectedPreset(null); // 清除预设选择
    }
    if (connectedKeyboard) {
      try {
        // 创建更新的灯光信息
        const updatedLightInfo = lightInfo.map((item: any, index: number) =>
          index === currentLightMode
            ? {
                ...item,
                colorValue: parseInt(newColor.replace("#", ""), 16),
                colorful: presetIndex === 8 ? 1 : 0,
                colorIndex:
                  presetIndex !== undefined && presetIndex !== null
                    ? presetIndex
                    : item?.colorIndex ?? 0,
              }
            : item
        );
        console.log(
          "newColor",
          newColor,
          parseInt(newColor.replace("#", ""), 16)
        );
        setLightInfo(updatedLightInfo);

        // 发送到设备（不用 await，避免颜色选择时的并发问题）
        if (updatedLightInfo[currentLightMode]) {
          connectedKeyboard.setLightInfo(updatedLightInfo[currentLightMode]);
        }

        console.log("设置颜色:", newColor, "预设索引:", presetIndex);
      } catch (error) {
        console.error("设置颜色失败:", error);
      }
    }
  };

  // RGB转HEX
  const rgbToHex = (r: number, g: number, b: number) => {
    return (
      "#" +
      ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()
    );
  };

  // HEX转RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  // HSV转RGB
  const hsvToRgb = (h: number, s: number, v: number) => {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0,
      g = 0,
      b = 0;

    if (0 <= h && h < 60) {
      r = c;
      g = x;
      b = 0;
    } else if (60 <= h && h < 120) {
      r = x;
      g = c;
      b = 0;
    } else if (120 <= h && h < 180) {
      r = 0;
      g = c;
      b = x;
    } else if (180 <= h && h < 240) {
      r = 0;
      g = x;
      b = c;
    } else if (240 <= h && h < 300) {
      r = x;
      g = 0;
      b = c;
    } else if (300 <= h && h < 360) {
      r = c;
      g = 0;
      b = x;
    }

    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((b + m) * 255),
    };
  };

  // 处理调色板交互
  const handleColorPaletteInteraction = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)
    );

    setColorPickerPosition({ x, y });

    // 根据位置计算颜色
    const hue = (hueSliderPosition / 100) * 360;
    const saturation = x / 100;
    const value = 1 - y / 100;

    const rgb = hsvToRgb(hue, saturation, value);
    setRgbValues(rgb);
    const newColor = rgbToHex(rgb.r, rgb.g, rgb.b);
    handleColorChange(newColor); // 使用新的颜色处理函数
  };

  // 处理调色板鼠标按下
  const handleColorPaletteMouseDown = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    setIsDragging(true);
    setDragType("palette");
    handleColorPaletteInteraction(event);
  };

  // 处理色相条交互
  const handleHueSliderInteraction = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)
    );

    setHueSliderPosition(x);

    // 根据当前调色板位置和新色相计算颜色
    const hue = (x / 100) * 360;
    const saturation = colorPickerPosition.x / 100;
    const value = 1 - colorPickerPosition.y / 100;

    const rgb = hsvToRgb(hue, saturation, value);
    setRgbValues(rgb);
    const newColor = rgbToHex(rgb.r, rgb.g, rgb.b);
    handleColorChange(newColor); // 使用新的颜色处理函数
  };

  // 处理色相条鼠标按下
  const handleHueSliderMouseDown = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    setIsDragging(true);
    setDragType("hue");
    handleHueSliderInteraction(event);
  };

  // 处理鼠标移动
  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    if (dragType === "palette") {
      handleColorPaletteInteraction(event);
    } else if (dragType === "hue") {
      handleHueSliderInteraction(event);
    }
  };

  // 处理鼠标松开
  const handleMouseUp = () => {
    setIsDragging(false);
    setDragType(null);
  };

  // 添加全局鼠标事件监听
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (event: MouseEvent) => {
        if (dragType === "palette") {
          const paletteElement = document.querySelector(
            "[data-color-palette]"
          ) as HTMLElement;
          if (paletteElement) {
            const rect = paletteElement.getBoundingClientRect();
            const x = Math.max(
              0,
              Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)
            );
            const y = Math.max(
              0,
              Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)
            );

            setColorPickerPosition({ x, y });

            const hue = (hueSliderPosition / 100) * 360;
            const saturation = x / 100;
            const value = 1 - y / 100;

            const rgb = hsvToRgb(hue, saturation, value);
            setRgbValues(rgb);
            const newColor = rgbToHex(rgb.r, rgb.g, rgb.b);
            handleColorChange(newColor); // 使用新的颜色处理函数
          }
        } else if (dragType === "hue") {
          const hueElement = document.querySelector(
            "[data-hue-slider]"
          ) as HTMLElement;
          if (hueElement) {
            const rect = hueElement.getBoundingClientRect();
            const x = Math.max(
              0,
              Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)
            );

            setHueSliderPosition(x);

            const hue = (x / 100) * 360;
            const saturation = colorPickerPosition.x / 100;
            const value = 1 - colorPickerPosition.y / 100;

            const rgb = hsvToRgb(hue, saturation, value);
            setRgbValues(rgb);
            const newColor = rgbToHex(rgb.r, rgb.g, rgb.b);
            handleColorChange(newColor); // 使用新的颜色处理函数
          }
        }
      };

      const handleGlobalMouseUp = () => {
        setIsDragging(false);
        setDragType(null);
      };

      document.addEventListener("mousemove", handleGlobalMouseMove);
      document.addEventListener("mouseup", handleGlobalMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleGlobalMouseMove);
        document.removeEventListener("mouseup", handleGlobalMouseUp);
      };
    }
  }, [
    isDragging,
    dragType,
    hueSliderPosition,
    colorPickerPosition.x,
    colorPickerPosition.y,
  ]);

  // 处理RGB输入变化
  const handleRgbChange = (component: "r" | "g" | "b", value: string) => {
    const numValue = Math.max(0, Math.min(255, parseInt(value) || 0));
    const newRgb = { ...rgbValues, [component]: numValue };
    setRgbValues(newRgb);
    const newColor = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    handleColorChange(newColor); // 使用新的颜色处理函数
  };

  // 处理HEX输入变化
  const handleHexChange = (value: string) => {
    if (value.match(/^#[0-9A-Fa-f]{6}$/)) {
      const rgb = hexToRgb(value);
      if (rgb) {
        setRgbValues(rgb);
      }
      handleColorChange(value); // 使用新的颜色处理函数
    }
  };

  // 预设颜色数组
  const presetColors = [
    { name: "红色", color: "#FF0000" },
    { name: "绿色", color: "#00FF00" },
    { name: "蓝色", color: "#0000FF" },
    { name: "黄色", color: "#FFFF00" },
    { name: "紫色", color: "#FF00FF" },
    { name: "青色", color: "#00FFFF" },
    { name: "白色", color: "#FFFFFF" },
    { name: "橙色", color: "#FF5000" },
  ];

  // 处理预设颜色选择
  const handlePresetColorSelect = (index: number, color: string) => {
    handleColorChange(color, index);
    setIsCustomColor(false);
  };

  // 处理混彩选择
  const handleMixedColorSelect = () => {
    handleColorChange(currentColor, 8); // 混彩的索引为8（因新增橙色）
    setIsCustomColor(true);
  };

  return (
    <Box
      ref={containerRef}
      className="w-full h-full flex flex-col"
      style={{
        marginLeft: "25px",
        width: "calc(100% - 50px)",
      }}
    >
      {/* 键盘预览区域 */}
      <Box
        style={{
          height: keyboardHeight,
          padding: "10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <KBKeyboardView />
      </Box>

      {/* 灯光控制区域 */}
      <Box
        p={6}
        style={{
          flex: 1,
          backgroundColor: bgColor,
          borderRadius: "8px",
          margin: "0 10px 10px 10px",
          overflow: "hidden",
          background: "rgba(255, 255, 255, 0.5)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 140, 0, 0.2)",
          boxShadow: "0 8px 32px rgba(255, 140, 0, 0.1)",
        }}
      >
        {/* 主要内容区域 - 三列布局 */}
        <Grid templateColumns="1fr 1fr 1fr" gap={8} height="calc(100% - 40px)">
          {/* 左侧 - 灯光效果 */}
          <Box>
            <Heading size="sm" mb={4} color={textColor}>
              {t("1015")}
            </Heading>
            <Box mb={3}>
              {/* 已移除灯效形式切换，仅保留灯效列表与自定义入口 */}
            </Box>
            <Grid
              templateColumns="repeat(4, 1fr)"
              gap={2}
              maxH="300px"
              overflowY="auto"
              css={{
                "&::-webkit-scrollbar": {
                  width: "8px",
                },
                "&::-webkit-scrollbar-track": {
                  background: "rgba(0, 0, 0, 0.1)",
                  borderRadius: "8px",
                },
                "&::-webkit-scrollbar-thumb": {
                  background: "rgba(255, 140, 0, 0.3)",
                  borderRadius: "8px",
                },
              }}
            >
              {/* 自定义模式入口卡片 */}
              <Box
                p={3}
                textAlign="center"
                borderRadius="md"
                cursor="pointer"
                bg={selectedMode === 128 ? selectedCardBgColor : cardBgColor}
                onClick={() => {
                  const baseIndex = selectedMode === 128
                    ? (lastNormalIndex ?? 0)
                    : selectedMode;
                  handleLightMode(baseIndex, 'custom');
                }}
                transition="all 0.2s ease"
                border="1px solid"
                borderColor={
                  selectedMode === 128
                    ? "rgb(255, 140, 0)"
                    : "rgba(255, 140, 0, 0.2)"
                }
                _hover={{
                  bg:
                    selectedMode === 128
                      ? selectedCardBgColor
                      : "rgba(255, 140, 0, 0.1)",
                  borderColor: "rgba(255, 140, 0, 0.5)",
                  transform: "translateY(-1px)",
                }}
                boxShadow={
                  selectedMode === 128
                    ? "0 4px 12px rgba(255, 140, 0, 0.3)"
                    : "0 2px 4px rgba(255, 140, 0, 0.1)"
                }
                style={{
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
              >
                {/* <Text fontSize="lg" mb={1} color={cardTextColor}>⚙</Text> */}
                <Text
                  fontSize="xs"
                  fontWeight={selectedMode === 128 ? "bold" : "normal"}
                  color="black"
                  noOfLines={1}
                >
                  {t("1141")}
                </Text>
              </Box>

              {/* 普通灯效列表 */}
              {lightModes.map((mode, index) => (
                <Box
                  key={mode.id}
                  p={3}
                  textAlign="center"
                  borderRadius="md"
                  cursor="pointer"
                  bg={
                    selectedMode === index ? selectedCardBgColor : cardBgColor
                  }
                  onClick={() => handleLightMode(index, 'normal')}
                  transition="all 0.2s ease"
                  border="1px solid"
                  borderColor={
                    selectedMode === index
                      ? "rgb(255, 140, 0)"
                      : "rgba(255, 140, 0, 0.2)"
                  }
                  _hover={{
                    bg:
                      selectedMode === index
                        ? selectedCardBgColor
                        : "rgba(255, 140, 0, 0.1)",
                    borderColor: "rgba(255, 140, 0, 0.5)",
                    transform: "translateY(-1px)",
                  }}
                  boxShadow={
                    selectedMode === index
                      ? "0 4px 12px rgba(255, 140, 0, 0.3)"
                      : "0 2px 4px rgba(255, 140, 0, 0.1)"
                  }
                  style={{
                    backdropFilter: "blur(8px)",
                    WebkitBackdropFilter: "blur(8px)",
                  }}
                >
                  <Text
                    fontSize="xs"
                    fontWeight={selectedMode === index ? "bold" : "normal"}
                    color="black"
                    noOfLines={1}
                  >
                    {mode.name}
                  </Text>
                </Box>
              ))}
            </Grid>
          </Box>

          {/* 中间 - 灯光参数 */}
          <Box>
            <Heading size="sm" mb={4} color={textColor}>
              {t("1016")}
            </Heading>

            {/* 灯光方向 */}
            {selectedMode !== 128 &&lightModes[currentLightMode]?.supportDirection && (
              <Box mb={6}>
                <Text
                  fontSize="sm"
                  color={textColor}
                  mb={2}
                  fontWeight="medium"
                >
                  灯光方向
                </Text>
                <HStack spacing={6}>
                  <Box
                    as="button"
                    onClick={() => handleDirectionChange("向左")}
                    bg={
                      direction === "向左"
                        ? "rgb(255, 140, 0)"
                        : "rgba(255, 255, 255, 0.5)"
                    }
                    border="1px solid"
                    borderColor={
                      direction === "向左"
                        ? "rgb(255, 140, 0)"
                        : "rgba(255, 140, 0, 0.3)"
                    }
                    borderRadius="md"
                    px={6}
                    py={3}
                    minW="80px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    cursor="pointer"
                    transition="all 0.2s ease"
                    _hover={{
                      bg:
                        direction === "向左"
                          ? "rgb(255, 140, 0)"
                          : "rgba(255, 140, 0, 0.1)",
                      borderColor: "rgba(255, 140, 0, 0.5)",
                      transform: "translateY(-1px)",
                    }}
                    boxShadow={
                      direction === "向左"
                        ? "0 4px 12px rgba(255, 140, 0, 0.3)"
                        : "0 2px 4px rgba(255, 140, 0, 0.1)"
                    }
                    style={{
                      backdropFilter: "blur(8px)",
                      WebkitBackdropFilter: "blur(8px)",
                    }}
                  >
                    <Text fontSize="xl" color="black" fontWeight="bold">
                      ←
                    </Text>
                  </Box>
                  <Box
                    as="button"
                    onClick={() => handleDirectionChange("向右")}
                    bg={
                      direction === "向右"
                        ? "rgb(255, 140, 0)"
                        : "rgba(255, 255, 255, 0.5)"
                    }
                    border="1px solid"
                    borderColor={
                      direction === "向右"
                        ? "rgb(255, 140, 0)"
                        : "rgba(255, 140, 0, 0.3)"
                    }
                    borderRadius="md"
                    px={6}
                    py={3}
                    minW="80px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    cursor="pointer"
                    transition="all 0.2s ease"
                    _hover={{
                      bg:
                        direction === "向右"
                          ? "rgb(255, 140, 0)"
                          : "rgba(255, 140, 0, 0.1)",
                      borderColor: "rgba(255, 140, 0, 0.5)",
                      transform: "translateY(-1px)",
                    }}
                    boxShadow={
                      direction === "向右"
                        ? "0 4px 12px rgba(255, 140, 0, 0.3)"
                        : "0 2px 4px rgba(255, 140, 0, 0.1)"
                    }
                    style={{
                      backdropFilter: "blur(8px)",
                      WebkitBackdropFilter: "blur(8px)",
                    }}
                  >
                    <Text fontSize="xl" color="black" fontWeight="bold">
                      →
                    </Text>
                  </Box>
                </HStack>
              </Box>
            )}

            {/* 灯光亮度 */}
            <Box mb={6}>
              <Flex justify="space-between" align="center" mb={3}>
                <Text color={textColor} fontWeight="medium" fontSize="sm">
                  {t("1018")}
                </Text>
                <Box
                  bg="rgba(255, 140, 0, 0.75)"
                  px={3}
                  py={1}
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  minWidth="36px"
                  backdropFilter="blur(4px)"
                  boxShadow="0 2px 6px rgba(255, 140, 0, 0.2)"
                >
                  <Text fontWeight="bold" color="black" fontSize="sm">
                    {brightness}
                  </Text>
                </Box>
              </Flex>
              <Slider
                value={brightness}
                onChange={handleBrightness}
                min={0}
                max={255}
                step={1}
              >
                <SliderTrack bg={sliderTrackColor} h="6px" borderRadius="full">
                  <SliderFilledTrack
                    bg={sliderFilledTrackColor}
                    borderRadius="full"
                  />
                </SliderTrack>
                <SliderThumb
                  boxSize={5}
                  bg="white"
                  border="2px solid"
                  borderColor={sliderThumbColor}
                  _focus={{ boxShadow: `0 0 0 3px rgba(255, 140, 0, 0.3)` }}
                />
              </Slider>
            </Box>

            {/* 灯光速度 - 只在支持速度的模式下显示 */}
            {selectedMode !== 128 && lightModes[currentLightMode]?.supportSpeed && (
              <Box>
                <Flex justify="space-between" align="center" mb={3}>
                  <Text color={textColor} fontWeight="medium" fontSize="sm">
                    {t("1027")}
                  </Text>
                  <Box
                    bg="rgba(255, 140, 0, 0.75)"
                    px={3}
                    py={1}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    minWidth="36px"
                    backdropFilter="blur(4px)"
                    boxShadow="0 2px 6px rgba(255, 140, 0, 0.2)"
                  >
                    <Text fontWeight="bold" color="black" fontSize="sm">
                      {speed}
                    </Text>
                  </Box>
                </Flex>
                <Slider
                  value={speed}
                  onChange={handleSpeed}
                  min={0}
                  max={5}
                  step={1}
                >
                  <SliderTrack
                    bg={sliderTrackColor}
                    h="6px"
                    borderRadius="full"
                  >
                    <SliderFilledTrack
                      bg={sliderFilledTrackColor}
                      borderRadius="full"
                    />
                  </SliderTrack>
                  <SliderThumb
                    boxSize={5}
                    bg="white"
                    border="2px solid"
                    borderColor={sliderThumbColor}
                    _focus={{ boxShadow: `0 0 0 3px rgba(255, 140, 0, 0.3)` }}
                  />
                </Slider>
              </Box>
            )}
          </Box>

          {/* 右侧 - 调色板 */}
          <Box>
            <Heading size="sm" mb={4} color={textColor}>
              {t("1017")}
            </Heading>

            {/* 检查当前模式是否支持单色调色板（自定义模式下始终显示） */}
            {(selectedMode === 128 || lightModes[currentLightMode]?.supportSingleColor) ? (
              <>
                {/* 调色板内容 */}
                <Box
                  data-color-palette
                  background={`hsl(${
                    (hueSliderPosition / 100) * 360
                  }, 100%, 50%)`}
                  borderRadius="lg"
                  p={4}
                  mb={4}
                  minH="150px"
                  position="relative"
                  cursor={selectedPreset === 8 && selectedMode !== 128 ? "not-allowed" : "crosshair"}
                  border="2px solid rgba(255, 140, 0, 0.3)"
                  opacity={selectedPreset === 8 && selectedMode !== 128 ? 0.5 : 1}
                  onMouseDown={
                    selectedPreset === 8 && selectedMode !== 128
                      ? undefined
                      : handleColorPaletteMouseDown
                  }
                  onMouseMove={
                    selectedPreset === 8 && selectedMode !== 128 ? undefined : handleMouseMove
                  }
                  onMouseUp={selectedPreset === 8 && selectedMode !== 128 ? undefined : handleMouseUp}
                  _before={{
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "linear-gradient(to right, white, transparent)",
                    borderRadius: "lg",
                    pointerEvents: "none",
                  }}
                  _after={{
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background:
                      "linear-gradient(to bottom, transparent, black)",
                    borderRadius: "lg",
                    pointerEvents: "none",
                  }}
                >
                  {/* 颜色选择点 */}
                  <Box
                    position="absolute"
                    left={`${colorPickerPosition.x}%`}
                    top={`${colorPickerPosition.y}%`}
                    w="12px"
                    h="12px"
                    borderRadius="full"
                    bg="white"
                    border="2px solid rgba(0, 0, 0, 0.8)"
                    boxShadow="0 2px 8px rgba(0,0,0,0.3)"
                    transform="translate(-50%, -50%)"
                    zIndex={2}
                    pointerEvents="none"
                  />
                </Box>

                {/* 色彩条 */}
                <Box
                  data-hue-slider
                  h="20px"
                  borderRadius="full"
                  background="linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
                  position="relative"
                  cursor={selectedPreset === 8 && selectedMode !== 128 ? "not-allowed" : "pointer"}
                  mb={4}
                  opacity={selectedPreset === 8 && selectedMode !== 128 ? 0.5 : 1}
                  onMouseDown={
                    selectedPreset === 8 && selectedMode !== 128 ? undefined : handleHueSliderMouseDown
                  }
                  onMouseMove={selectedPreset === 8 && selectedMode !== 128 ? undefined : handleMouseMove}
                  onMouseUp={selectedPreset === 8 && selectedMode !== 128 ? undefined : handleMouseUp}
                >
                  {/* 滑块 */}
                  <Box
                    position="absolute"
                    left={`${hueSliderPosition}%`}
                    top="50%"
                    w="16px"
                    h="16px"
                    borderRadius="full"
                    bg="white"
                    border="2px solid rgba(0, 0, 0, 0.8)"
                    boxShadow="0 2px 8px rgba(0,0,0,0.3)"
                    transform="translate(-50%, -50%)"
                    pointerEvents="none"
                  />
                </Box>

                 {/* 预设颜色选择 - 自定义模式时隐藏 */}
                 {selectedMode !== 127 && (
                   <Box mb={4}>
                     <Text fontSize="xs" color={textColor} mb={2}>
                       {t("1019")}
                     </Text>
                  <Grid templateColumns="repeat(9, 1fr)" gap={1}>
                       {presetColors.map((preset, index) => (
                         <Box
                           key={index}
                           as="button"
                           onClick={() =>
                             handlePresetColorSelect(index, preset.color)
                           }
                           bg={preset.color}
                           borderRadius="md"
                           h="28px"
                           border="2px solid"
                           borderColor={
                             selectedPreset === index
                               ? "rgb(255, 140, 0)"
                               : "rgba(255, 255, 255, 0.3)"
                           }
                           cursor="pointer"
                           transition="all 0.2s ease"
                           _hover={{
                             borderColor: "rgb(255, 140, 0)",
                             transform: "scale(1.05)",
                           }}
                           boxShadow={
                             selectedPreset === index
                               ? "0 0 0 1px rgb(255, 140, 0)"
                               : "0 1px 3px rgba(0,0,0,0.1)"
                           }
                           position="relative"
                         >
                           {selectedPreset === index && (
                             <Box
                               position="absolute"
                               top="50%"
                               left="50%"
                               transform="translate(-50%, -50%)"
                               color="black"
                               fontSize="sm"
                               fontWeight="bold"
                               textShadow="0 0 3px rgba(255,255,255,0.8)"
                             >
                               ✓
                             </Box>
                           )}
                         </Box>
                       ))}
                       {/* 混彩选项 */}
                       <Box
                         as="button"
                         onClick={handleMixedColorSelect}
                         background="linear-gradient(45deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
                         borderRadius="md"
                         h="28px"
                         border="2px solid"
                         borderColor={
                        selectedPreset === 8
                             ? "rgb(255, 140, 0)"
                             : "rgba(255, 255, 255, 0.3)"
                         }
                         cursor="pointer"
                         transition="all 0.2s ease"
                         _hover={{
                           borderColor: "rgb(255, 140, 0)",
                           transform: "scale(1.05)",
                         }}
                         boxShadow={
                        selectedPreset === 8
                             ? "0 0 0 1px rgb(255, 140, 0)"
                             : "0 1px 3px rgba(0,0,0,0.1)"
                         }
                         position="relative"
                       >
                      {selectedPreset === 8 && (
                           <Box
                             position="absolute"
                             top="50%"
                             left="50%"
                             transform="translate(-50%, -50%)"
                             color="black"
                             fontSize="sm"
                             fontWeight="bold"
                             textShadow="0 0 3px rgba(255,255,255,0.8)"
                           >
                             ✓
                           </Box>
                         )}
                       </Box>
                     </Grid>
                   </Box>
                 )}

                {/* RGB/HEX 输入 */}
                <Grid templateColumns="repeat(2, 1fr)" gap={2} mb={2}>
                  <Box>
                    <Text fontSize="xs" color={textColor} mb={1}>
                      RGB
                    </Text>
                    <Flex gap={1}>
                      <Input
                        size="sm"
                        value={rgbValues.r}
                        onChange={(e) => handleRgbChange("r", e.target.value)}
                        bg="rgba(255, 255, 255, 0.5)"
                        border="1px solid rgba(255, 140, 0, 0.3)"
                        color={textColor}
                        textAlign="center"
                        borderRadius="md"
                        isDisabled={selectedPreset === 8 && selectedMode !== 128}
                        opacity={selectedPreset === 8 && selectedMode !== 128 ? 0.5 : 1}
                        _hover={{
                          bg: "rgba(255, 255, 255, 0.7)",
                          borderColor: "rgba(255, 140, 0, 0.5)",
                        }}
                        _focus={{
                          bg: "rgba(255, 255, 255, 0.8)",
                          borderColor: "rgb(255, 140, 0)",
                          boxShadow: "0 0 0 1px rgb(255, 140, 0)",
                        }}
                      />
                      <Input
                        size="sm"
                        value={rgbValues.g}
                        onChange={(e) => handleRgbChange("g", e.target.value)}
                        bg="rgba(255, 255, 255, 0.5)"
                        border="1px solid rgba(255, 140, 0, 0.3)"
                        color={textColor}
                        textAlign="center"
                        borderRadius="md"
                        isDisabled={selectedPreset === 8 && selectedMode !== 128}
                        opacity={selectedPreset === 8 && selectedMode !== 128 ? 0.5 : 1}
                        _hover={{
                          bg: "rgba(255, 255, 255, 0.7)",
                          borderColor: "rgba(255, 140, 0, 0.5)",
                        }}
                        _focus={{
                          bg: "rgba(255, 255, 255, 0.8)",
                          borderColor: "rgb(255, 140, 0)",
                          boxShadow: "0 0 0 1px rgb(255, 140, 0)",
                        }}
                      />
                      <Input
                        size="sm"
                        value={rgbValues.b}
                        onChange={(e) => handleRgbChange("b", e.target.value)}
                        bg="rgba(255, 255, 255, 0.5)"
                        border="1px solid rgba(255, 140, 0, 0.3)"
                        color={textColor}
                        textAlign="center"
                        borderRadius="md"
                        isDisabled={selectedPreset === 8 && selectedMode !== 128}
                        opacity={selectedPreset === 8 && selectedMode !== 128 ? 0.5 : 1}
                        _hover={{
                          bg: "rgba(255, 255, 255, 0.7)",
                          borderColor: "rgba(255, 140, 0, 0.5)",
                        }}
                        _focus={{
                          bg: "rgba(255, 255, 255, 0.8)",
                          borderColor: "rgb(255, 140, 0)",
                          boxShadow: "0 0 0 1px rgb(255, 140, 0)",
                        }}
                      />
                    </Flex>
                  </Box>
                  <Box>
                    <Text fontSize="xs" color={textColor} mb={1}>
                      HEX
                    </Text>
                    <Input
                      size="sm"
                      value={currentColor}
                      onChange={(e) => handleHexChange(e.target.value)}
                      bg="rgba(255, 255, 255, 0.5)"
                      border="1px solid rgba(255, 140, 0, 0.3)"
                      color={textColor}
                      textAlign="center"
                      borderRadius="md"
                      isDisabled={selectedPreset === 8 && selectedMode !== 128}
                      opacity={selectedPreset === 8 && selectedMode !== 128 ? 0.5 : 1}
                      _hover={{
                        bg: "rgba(255, 255, 255, 0.7)",
                        borderColor: "rgba(255, 140, 0, 0.5)",
                      }}
                      _focus={{
                        bg: "rgba(255, 255, 255, 0.8)",
                        borderColor: "rgb(255, 140, 0)",
                        boxShadow: "0 0 0 1px rgb(255, 140, 0)",
                      }}
                    />
                  </Box>
                </Grid>
              </>
            ) : (
              /* 不支持单色调色板的模式 - 隐藏调色板 */
              <Box
                p={6}
                borderRadius="lg"
                bg="rgba(255, 255, 255, 0.1)"
                border="1px solid rgba(255, 140, 0, 0.2)"
                textAlign="center"
                minH="300px"
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize="sm" color="black" textAlign="center">
                  {t("1028")}
                </Text>
              </Box>
            )}
          </Box>
        </Grid>
      </Box>

      {/* 保存中Loading Modal */}
      {isSettingLight && (
        <Modal isOpen={true} onClose={() => {}} isCentered>
          <ModalOverlay bg="rgba(0, 0, 0, 0.1)" backdropFilter="blur(8px)" />
          <ModalContent
            bg="rgba(255, 255, 255, 0.95)"
            backdropFilter="blur(20px)"
            borderRadius="20px"
            p={8}
            maxW="320px"
            border="1px solid rgba(255, 165, 0, 0.2)"
            boxShadow="0 8px 32px rgba(255, 165, 0, 0.1)"
            style={{ WebkitBackdropFilter: "blur(20px)" }}
          >
            <Flex direction="column" align="center" justify="center">
              <Box mb={6} position="relative">
                <Spinner
                  size="xl"
                  thickness="3px"
                  speed="0.8s"
                  style={{
                    color: "rgb(255, 140, 0)",
                    filter: "drop-shadow(0 2px 4px rgba(255, 165, 0, 0.2))",
                  }}
                />
              </Box>
              <Text
                fontSize="md"
                fontWeight="500"
                textAlign="center"
                color="rgb(71, 85, 105)"
              >
                {t("1071")}
              </Text>
            </Flex>
          </ModalContent>
        </Modal>
      )}
    </Box>
  );
}

export default KBLightSetting;
