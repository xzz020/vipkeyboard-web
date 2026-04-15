"use client";

import { useContext, useEffect, useRef, useState, useCallback } from "react";
import { MainContext } from "@/src/providers/MainProvider";
import KBKeySetting from "./Keyboard/KBKeySetting";
import KBLightSetting from "./Keyboard/KBLightSetting";
import KBSetting from "./Keyboard/KBSetting";
import KBDeviceInfo from "./Keyboard/KBDeviceInfo";
import Macro from "./Keyboard/Macro";
import Header from "./Common/Header";
import HomePage from "./Common/HomePage";
import { Box, Text, Flex, Image, Spinner } from "@chakra-ui/react";
import { USBDetect } from "../shims/usb-detection";

// 定义组件内常量
const MAX_ZOOM_LEVEL = 1.5;

function MainKeyboard() {
  const {
    deviceStatus,
    setDeviceStatus,
    deviceOnline,
    setDeviceOnline,
    currentTab,
    connectKeyboard,
    keyboardConnectLoading,
    t,
  } = useContext(MainContext);

  // 背景相关状态管理
  const [backgroundType, setBackgroundType] = useState<"video" | "image">("image");
  const [customBackground, setCustomBackground] = useState<string>("");
  const [videoError, setVideoError] = useState(false);

  // 使用useRef保存最新的设备状态，避免闭包问题
  const deviceStatusRef = useRef(deviceStatus);

  // 当deviceStatus改变时更新ref
  useEffect(() => {
    deviceStatusRef.current = deviceStatus;
  }, [deviceStatus]);

  // 加载保存的背景设置
  useEffect(() => {
    const savedBackgroundType = localStorage.getItem("homeBackgroundType");
    const savedCustomBackground = localStorage.getItem("homeCustomBackground");

    if (savedBackgroundType) {
      setBackgroundType(savedBackgroundType as "video" | "image");
    }
    if (savedCustomBackground) {
      setCustomBackground(savedCustomBackground);
    }
  }, []);

  // 监听localStorage变化，实现实时同步
  useEffect(() => {
    // 处理跨标签页的storage事件
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "homeBackgroundType" && e.newValue) {
        setBackgroundType(e.newValue as "video" | "image");
        // 如果切换回视频背景，重置视频错误状态
        if (e.newValue === "video") {
          setVideoError(false);
        }
      }
      if (e.key === "homeCustomBackground" && e.newValue) {
        setCustomBackground(e.newValue);
      }
    };

    // 处理同页面内的自定义事件
    const handleBackgroundSettingsChange = (e: CustomEvent) => {
      const { type, customBg } = e.detail;
      setBackgroundType(type);
      if (customBg) {
        setCustomBackground(customBg);
      }
      // 如果切换回视频背景，重置视频错误状态
      if (type === "video") {
        setVideoError(false);
      }
    };

    // 监听storage事件（跨标签页同步）
    window.addEventListener('storage', handleStorageChange);
    // 监听自定义事件（同页面内同步）
    window.addEventListener('backgroundSettingsChanged', handleBackgroundSettingsChange as EventListener);

    // 清理函数
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('backgroundSettingsChanged', handleBackgroundSettingsChange as EventListener);
    };
  }, []);

  // 处理视频加载错误
  const handleVideoError = useCallback(() => {
    console.log("视频加载失败，切换到静态背景");
    setVideoError(true);
  }, []);

  // 设备断开连接的回调函数
  const handleDeviceRemove = useCallback((device: HIDDevice) => {
    console.log("设备已断开:", device.productName || "未知设备");
    setDeviceStatus(false);
    setDeviceOnline(false);
    // 添加1000毫秒延迟，确保设备初始化完成
    // setTimeout(() => {
    //   connectKeyboard([{ usagePage: 0xff00, usage: 0x0001 }]);
    // }, 1000);
  }, [connectKeyboard]);

  // 设备连接的回调函数
  const handleDeviceConnect = useCallback((device: HIDDevice) => {
    console.log("设备已连接:", device.productName || "未知设备");
    // if (device.vendorId === 0x088D && device.productId === 0x062E) {
    //   // 添加1000毫秒延迟，确保设备初始化完成
    //   setTimeout(() => {
    //     connectKeyboard([{ usagePage: 0xff00, usage: 0x0001 }]);
    //   }, 1000);
    // }
  }, [connectKeyboard]);

  // 阻止过度缩放的函数
  const preventExcessiveZoom = useCallback((e: WheelEvent) => {
    // 获取当前缩放级别
    const currentZoom = window.devicePixelRatio || 1;
    
    // 仅在按下Ctrl键且尝试放大并且当前缩放级别已达到或超过最大限制时阻止默认行为
    if (e.ctrlKey && e.deltaY < 0 && currentZoom >= MAX_ZOOM_LEVEL) {
      e.preventDefault();
    }
  }, []);

  // 阻止键盘缩放的函数
  const preventKeyboardZoom = useCallback((e: KeyboardEvent) => {
    const currentZoom = window.devicePixelRatio || 1;
    
    // 仅在按下Ctrl键且尝试放大并且当前缩放级别已达到或超过最大限制时阻止默认行为
    if ((e.ctrlKey || e.metaKey) && 
        (e.key === '+' || e.key === '=' || (e.key === 'ArrowUp' && e.ctrlKey)) && 
        currentZoom >= MAX_ZOOM_LEVEL) {
      e.preventDefault();
    }
  }, []);

  // 设置USB设备监控和缩放限制
  useEffect(() => {
    // 启动USB设备监控
    USBDetect.startMonitoring();
    
    // 添加USB设备事件监听器
    USBDetect.on("disconnect", handleDeviceRemove);
    USBDetect.on("connect", handleDeviceConnect);
    
    // 添加缩放限制事件监听器
    document.addEventListener('wheel', preventExcessiveZoom, { passive: false });
    document.addEventListener('keydown', preventKeyboardZoom);
    
    // 清理函数
    return () => {
      // 清理所有资源
      USBDetect.off("disconnect", handleDeviceRemove);
      USBDetect.off("connect", handleDeviceConnect);
      document.removeEventListener('wheel', preventExcessiveZoom);
      document.removeEventListener('keydown', preventKeyboardZoom);
      
      // 注意：不要在这里停止监控，因为其他组件可能仍需要监控
      // 如果确实需要停止，应在应用退出时调用 USBDetect.cleanup()
    };
  }, [handleDeviceRemove, handleDeviceConnect, preventExcessiveZoom, preventKeyboardZoom]);

  // 设置viewport限制
  useEffect(() => {
    // 查找或创建viewport meta标签
    const getOrCreateViewportMeta = () => {
      let meta = document.querySelector('meta[name="viewport"]') as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'viewport';
        document.head.appendChild(meta);
      }
      return meta;
    };
    
    const viewportMeta = getOrCreateViewportMeta();
    const originalContent = viewportMeta.content;
    
    // 设置限制最大缩放级别的视口设置
    viewportMeta.setAttribute('content', 
      `width=device-width, initial-scale=1.0, maximum-scale=${MAX_ZOOM_LEVEL}, user-scalable=yes`
    );
    
    // 组件卸载时恢复原始设置
    return () => {
      viewportMeta.setAttribute('content', originalContent);
    };
  }, []);

  const connectLoadingOverlay = keyboardConnectLoading ? (
    <Flex
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      zIndex={100000}
      align="center"
      justify="center"
      flexDirection="column"
      gap={4}
      bg="rgba(15, 23, 42, 0.55)"
      backdropFilter="blur(8px)"
      style={{ WebkitBackdropFilter: "blur(8px)" }}
    >
      <Spinner
        thickness="4px"
        speed="0.65s"
        emptyColor="rgba(255,255,255,0.2)"
        color="orange.300"
        size="xl"
      />
      <Text color="white" fontSize="md" fontWeight="600" textAlign="center" px={4}>
        {t("1039")}
      </Text>
    </Flex>
  ) : null;

  // 根据设备状态与当前标签渲染（homepage 时显示首页，保持连接）
  return deviceStatus && currentTab !== "homepage" ? (
    <Box 
      style={{
        width: "100%",
        height: "100vh",
        position: "relative",
        overflow: "hidden"
      }}
    >
      {/* 背景区域 - 与HomePage保持一致 */}
      <Box position="absolute" top={0} left={0} w="100%" h="100%" zIndex={0}>
        {backgroundType === "video" && !videoError ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              minWidth: "100%",
              minHeight: "100%",
              width: "auto",
              height: "auto",
              transform: "translate(-50%, -50%)",
              objectFit: "cover",
            }}
            onError={handleVideoError}
          >
            <source src="/home.mp4" type="video/mp4" />
          </video>
        ) : (
          <Box
            position="absolute"
            top={0}
            left={0}
            w="100%"
            h="100%"
            style={{
              backgroundImage:
                backgroundType === "image" && customBackground
                  ? `url(${customBackground})`
                  : "url(/main_bkg.png)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />
        )}
      </Box>

      {/* 主内容区 */}
      <Box 
        position="relative" 
        zIndex={1}
        display="flex"
        flexDirection="column"
        height="100vh"
        style={{
          backdropFilter: "blur(2px)",
          WebkitBackdropFilter: "blur(2px)",
        }}
      >
        {/* 标题栏区域 */}
        <Box
          position="sticky"
          top={0}
          zIndex={2}
        >
          <Header />
        </Box>

        {/* 主内容区 */}
        <Box 
          flex="1"
          p={2}
          overflowY="auto"
          overflowX="hidden"
          display="flex"
          justifyContent="center"
          sx={{
            '&::-webkit-scrollbar': { width: '3px' },
            '&::-webkit-scrollbar-track': { 
              width: '4px', 
              background: 'rgba(74, 222, 210, 0.1)',
              borderRadius: '24px'
            },
            '&::-webkit-scrollbar-thumb': { 
              background: 'rgba(74, 222, 210, 0.3)', 
              borderRadius: '24px',
              '&:hover': {
                background: 'rgba(74, 222, 210, 0.5)'
              }
            },
          }}
        >
          {/* 内容卡片容器 */}
          <Box
            w="full"
            bg="rgba(255, 255, 255, 0.05)"
            borderRadius="lg"
            p={1}
            boxShadow="0 4px 12px rgba(74, 222, 210, 0.1)"
            border="1px solid rgba(74, 222, 210, 0.1)"
            backdropFilter="blur(8px)"
            minH="calc(100vh - 16rem)"
            transition="all 0.3s ease"
            _hover={{
              boxShadow: "0 8px 24px rgba(74, 222, 210, 0.15)",
              borderColor: "rgba(74, 222, 210, 0.2)"
            }}
          >
            {
              {
                'kb-keyremap': <KBKeySetting />,
                'kb-light': <KBLightSetting />,
                'macro': <Macro />,
                'kb-setting': <KBSetting />,
                'kb-deviceinfo': <KBDeviceInfo />,
              }[currentTab]
            }
          </Box>
        </Box>
      </Box>

      {/* 设备离线遮罩层 */}
      {!deviceOnline && (
        <Flex
          position="absolute"
          top="0"
          left="0"
          width="100%"
          height="100%"
          bg="rgba(17, 24, 39, 0.7)"
          backdropFilter="blur(5px)"
          justifyContent="center"
          alignItems="center"
          zIndex="1000"
          userSelect="none"
          pointerEvents="none"
          sx={{
            animation: 'fadeIn 0.3s ease-in-out',
            '@keyframes fadeIn': {
              '0%': { opacity: 0 },
              '100%': { opacity: 1 }
            }
          }}
        >
          <Text
            color="white"
            fontSize="lg"
            bg="rgba(74, 222, 210, 0.1)"
            px="5"
            py="3"
            borderRadius="md"
            boxShadow="0 4px 12px rgba(74, 222, 210, 0.2)"
            border="1px solid rgba(74, 222, 210, 0.2)"
            sx={{
              animation: 'pulse 2s ease-in-out infinite',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)', boxShadow: '0 4px 12px rgba(74, 222, 210, 0.2)' },
                '50%': { transform: 'scale(1.02)', boxShadow: '0 4px 20px rgba(74, 222, 210, 0.3)' },
                '100%': { transform: 'scale(1)', boxShadow: '0 4px 12px rgba(74, 222, 210, 0.2)' }
              }
            }}
          >
            {t("70")}
          </Text>
        </Flex>
      )}
      {connectLoadingOverlay}
    </Box>
  ) : (
    <>
      <HomePage />
      {connectLoadingOverlay}
    </>
  );
}

export default MainKeyboard;
