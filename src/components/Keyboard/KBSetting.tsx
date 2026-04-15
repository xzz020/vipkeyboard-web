"use client";

import { MainContext } from "@/src/providers/MainProvider";
import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  Switch,
  Select,
  Divider,
  useColorModeValue,
  Button,
  FormControl,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Tooltip,
  Checkbox,
} from "@chakra-ui/react";
import { useContext, useState, useEffect } from "react";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

function KBSetting() {
  const {
    t,
    connectedKeyboard,
    lockWin,
    setLockWin,
    lockAltF4,
    setLockAltF4,
    lockAltTab,
    setLockAltTab,
    sleepTimer,
    setSleepTimer,
    hibernateTimer,
    setHibernateTimer,
  } = useContext(MainContext);

  // 锁Win
  const HandleLockWin = async () => {
    const newLockWin = !lockWin;
    setLockWin(newLockWin ? 1 : 0);
    if (connectedKeyboard) {
      await connectedKeyboard.setLockWin(newLockWin);
    }
  };

  // 锁定Alt+F4
  const HandleLockAltF4 = async () => {
    const newLockAltF4 = !lockAltF4;
    setLockAltF4(newLockAltF4 ? 1 : 0);
    if (connectedKeyboard) {
      await connectedKeyboard.setLockAltF4(newLockAltF4);
    }
  };

  // 锁定Alt+Tab
  const HandleLockAltTab = async () => {
    const newLockAltTab = !lockAltTab;
    setLockAltTab(newLockAltTab ? 1 : 0);
    if (connectedKeyboard) {
      await connectedKeyboard.setLockAltTab(newLockAltTab);
    }
  };

  /** 不待机（待机时间为 0）时，休眠固定为 0 且不可单独修改；仅不休眠（休眠为 0）时仍可改待机时间 */
  const hibernateLockedByNoStandby = sleepTimer === 0;

  // 休眠时间：拖动时只更新界面，松手后再写入设备（避免频繁通讯）
  const HandleSleepTimerChange = (value: number) => {
    setSleepTimer(value);
    if (value === 0) {
      setHibernateTimer(0);
    }
  };

  const HandleSleepTimerCommit = async (value: number) => {
    setSleepTimer(value);
    if (value === 0) {
      setHibernateTimer(0);
    }
    if (connectedKeyboard) {
      await connectedKeyboard.setSleepTimer(value);
    }
  };

  const HandleHibernateTimerChange = (value: number) => {
    if (hibernateLockedByNoStandby) return;
    setHibernateTimer(value);
  };

  const HandleHibernateTimerCommit = async (value: number) => {
    if (hibernateLockedByNoStandby) return;
    setHibernateTimer(value);
    if (connectedKeyboard) {
      await connectedKeyboard.setHibernateTimer(value);
    }
  };

  useEffect(() => {
    if (sleepTimer === 0 && hibernateTimer !== 0) {
      setHibernateTimer(0);
    }
  }, [sleepTimer, hibernateTimer, setHibernateTimer]);

  /** 取消「永不待机」且当前为 0 分钟时，恢复为默认分钟数以便拖动条可用 */
  const TIMER_UNCHECK_DEFAULT = 2;
  const TIMER_UNCHECK_DEFAULT_HIBERNATE = 30;

  const HandleNeverStandbyCheckbox = (checked: boolean) => {
    if (checked) {
      setSleepTimer(0);
      setHibernateTimer(0);
      void (async () => {
        if (connectedKeyboard) {
          await connectedKeyboard.setSleepTimer(0);
        }
      })();
    } else if (sleepTimer === 0) {
      HandleSleepTimerChange(TIMER_UNCHECK_DEFAULT);
      void HandleSleepTimerCommit(TIMER_UNCHECK_DEFAULT);
    }
  };

  const HandleNeverHibernateCheckbox = (checked: boolean) => {
    if (hibernateLockedByNoStandby) return;
    if (checked) {
      HandleHibernateTimerChange(0);
      void HandleHibernateTimerCommit(0);
    } else if (hibernateTimer === 0) {
      HandleHibernateTimerChange(TIMER_UNCHECK_DEFAULT_HIBERNATE);
      void HandleHibernateTimerCommit(TIMER_UNCHECK_DEFAULT_HIBERNATE);
    }
  };

  return (
    <Box p={8} minH="calc(100vh - 200px)">
      {/* 页面标题 */}
      <MotionBox
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        mb={8}
      >
        <Heading size="lg" color="rgb(15, 23, 42)" fontWeight="600" mb={2}>
          {t("1020")}
        </Heading>
        <Text color="rgb(100, 116, 139)" fontSize="md">
          {t("1021")}
        </Text>
      </MotionBox>

      {/* 设置卡片列表 */}
      <Stack spacing={6}>
        {/* Win键锁定设置 */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          borderRadius="16px"
          p={6}
          _hover={{
            boxShadow: "0 8px 32px rgba(255, 140, 0, 0.12)",
            transform: "translateY(-2px)",
          }}
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 4px 20px rgba(255, 140, 0, 0.08)",
            transition: "all 0.3s ease",
          }}
        >
          <Flex align="center" justify="space-between">
            <Box flex="1">
              <Text
                fontWeight="600"
                fontSize="lg"
                color="rgb(15, 23, 42)"
                mb={1}
              >
                {t("600")}
              </Text>
              <Text color="rgb(100, 116, 139)" fontSize="sm" lineHeight="1.5">
                {t("601")}
              </Text>
            </Box>
            <Box ml={6}>
              <Switch
                isChecked={lockWin == 1 ? true : false}
                onChange={HandleLockWin}
                size="lg"
                sx={{
                  ".chakra-switch__track": {
                    bg:
                      lockWin == 1 ? "rgb(255, 140, 0)" : "rgb(226, 232, 240)",
                    _checked: {
                      bg: "rgb(255, 140, 0)",
                    },
                  },
                  ".chakra-switch__thumb": {
                    bg: "white",
                    boxShadow: "0 2px 4px rgba(255, 140, 0, 0.2)",
                  },
                }}
              />
            </Box>
          </Flex>
        </MotionBox>

        {/* Alt+F4锁定设置 */}
        { true &&  <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          borderRadius="16px"
          p={6}
          _hover={{
            boxShadow: "0 8px 32px rgba(255, 140, 0, 0.12)",
            transform: "translateY(-2px)",
          }}
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 4px 20px rgba(255, 140, 0, 0.08)",
            transition: "all 0.3s ease",
          }}
        >
          <Flex align="center" justify="space-between">
            <Box flex="1">
              <Text
                fontWeight="600"
                fontSize="lg"
                color="rgb(15, 23, 42)"
                mb={1}
              >
                {t("1022")} Alt+F4
              </Text>
              <Text color="rgb(100, 116, 139)" fontSize="sm" lineHeight="1.5">
                {t("1023")}
              </Text>
            </Box>
            <Box ml={6}>
              <Switch
                isChecked={lockAltF4 == 1 ? true : false}
                onChange={HandleLockAltF4}
                size="lg"
                sx={{
                  ".chakra-switch__track": {
                    bg:
                      lockAltF4 == 1
                        ? "rgb(255, 140, 0)"
                        : "rgb(226, 232, 240)",
                    _checked: {
                      bg: "rgb(255, 140, 0)",
                    },
                  },
                  ".chakra-switch__thumb": {
                    bg: "white",
                    boxShadow: "0 2px 4px rgba(255, 140, 0, 0.2)",
                  },
                }}
              />
            </Box>
          </Flex>
        </MotionBox>}

        {/* Alt+Tab锁定设置 */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          borderRadius="16px"
          p={6}
          _hover={{
            boxShadow: "0 8px 32px rgba(255, 140, 0, 0.12)",
            transform: "translateY(-2px)",
          }}
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 4px 20px rgba(255, 140, 0, 0.08)",
            transition: "all 0.3s ease",
          }}
        >
          <Flex align="center" justify="space-between">
            <Box flex="1">
              <Text
                fontWeight="600"
                fontSize="lg"
                color="rgb(15, 23, 42)"
                mb={1}
              >
                {t("1022")} Alt+Tab
              </Text>
              <Text color="rgb(100, 116, 139)" fontSize="sm" lineHeight="1.5">
                {t("1024")}
              </Text>
            </Box>
            <Box ml={6}>
              <Switch
                isChecked={lockAltTab == 1 ? true : false}
                onChange={HandleLockAltTab}
                size="lg"
                sx={{
                  ".chakra-switch__track": {
                    bg:
                      lockAltTab == 1
                        ? "rgb(255, 140, 0)"
                        : "rgb(226, 232, 240)",
                    _checked: {
                      bg: "rgb(255, 140, 0)",
                    },
                  },
                  ".chakra-switch__thumb": {
                    bg: "white",
                    boxShadow: "0 2px 4px rgba(255, 140, 0, 0.2)",
                  },
                }}
              />
            </Box>
          </Flex>
        </MotionBox>

        {/* 待机时间设置 */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          borderRadius="16px"
          p={6}
          _hover={{
            boxShadow: "0 8px 32px rgba(255, 140, 0, 0.12)",
            transform: "translateY(-2px)",
          }}
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 4px 20px rgba(255, 140, 0, 0.08)",
            transition: "all 0.3s ease",
          }}
        >
          <Text fontWeight="600" fontSize="lg" color="rgb(15, 23, 42)" mb={1}>
            {t("611")}
          </Text>
          <Text color="rgb(100, 116, 139)" fontSize="sm" lineHeight="1.5">
                {t("612")}
          </Text>

          <Flex align="center">
            <Slider
              aria-label="sleep-timer"
              min={0}
              max={60}
              step={1}
              value={sleepTimer}
              onChange={HandleSleepTimerChange}
              onChangeEnd={HandleSleepTimerCommit}
              colorScheme="orange"
              w="60%"
              mr={4}
            >
              <SliderTrack>
                <SliderFilledTrack />
              </SliderTrack>
              <SliderThumb />
            </Slider>
            <Text
              color="rgb(255, 140, 0)"
              fontWeight="600"
              flexShrink={0}
              mr={4}
            >
              {sleepTimer} {t("607")}
            </Text>
            <Checkbox
              colorScheme="orange"
              isChecked={sleepTimer === 0}
              onChange={(e) => HandleNeverStandbyCheckbox(e.target.checked)}
              sx={{
                ".chakra-checkbox__control": {
                  borderColor: "rgb(255, 140, 0)",
                  _checked: {
                    bg: "rgb(255, 140, 0)",
                    borderColor: "rgb(255, 140, 0)",
                  },
                },
              }}
              whiteSpace="nowrap"
              ml="auto"
            >
              <Text as="span" color="rgb(15, 23, 42)" fontWeight="500" fontSize="sm">
                {t("613")}
              </Text>
            </Checkbox>
          </Flex>
        </MotionBox>

        {/* 休眠时间设置 */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          borderRadius="16px"
          p={6}
          _hover={{
            boxShadow: "0 8px 32px rgba(255, 140, 0, 0.12)",
            transform: "translateY(-2px)",
          }}
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 140, 0, 0.2)",
            boxShadow: "0 4px 20px rgba(255, 140, 0, 0.08)",
            transition: "all 0.3s ease",
          }}
        >
          <Text fontWeight="600" fontSize="lg" color="rgb(15, 23, 42)" mb={1}>
            {t("606")}
          </Text>
          <Text color="rgb(100, 116, 139)" fontSize="sm" lineHeight="1.5">
            {t("610")}
          </Text>

          <Flex align="center">
            <Slider
              aria-label="hibernate-timer"
              min={0}
              max={60}
              step={1}
              value={hibernateLockedByNoStandby ? 0 : hibernateTimer}
              onChange={HandleHibernateTimerChange}
              onChangeEnd={HandleHibernateTimerCommit}
              isDisabled={hibernateLockedByNoStandby}
              colorScheme="orange"
              w="60%"
              mr={4}
            >
              <SliderTrack>
                <SliderFilledTrack />
              </SliderTrack>
              <SliderThumb />
            </Slider>
            <Text
              color="rgb(255, 140, 0)"
              fontWeight="600"
              flexShrink={0}
              mr={4}
              opacity={hibernateLockedByNoStandby ? 0.5 : 1}
            >
              {hibernateLockedByNoStandby ? 0 : hibernateTimer} {t("607")}
            </Text>
            <Checkbox
              colorScheme="orange"
              isChecked={
                hibernateLockedByNoStandby ? true : hibernateTimer === 0
              }
              isDisabled={hibernateLockedByNoStandby}
              onChange={(e) => HandleNeverHibernateCheckbox(e.target.checked)}
              sx={{
                ".chakra-checkbox__control": {
                  borderColor: "rgb(255, 140, 0)",
                  _checked: {
                    bg: "rgb(255, 140, 0)",
                    borderColor: "rgb(255, 140, 0)",
                  },
                },
              }}
              whiteSpace="nowrap"
              ml="auto"
            >
              <Text as="span" color="rgb(15, 23, 42)" fontWeight="500" fontSize="sm">
                {t("614")}
              </Text>
            </Checkbox>
          </Flex>
        </MotionBox>
      </Stack>
    </Box>
  );
}

export default KBSetting;
