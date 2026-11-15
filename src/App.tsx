import { useState } from 'react';
import './App.css';
import { EmotionDetailCard } from './components/EmotionDetailCard';
import { useRecordStorage } from './hooks/useRecordStorage';
import { useSettingsStorage } from "./hooks/useSettingsStorage";
import { getCycleEndDate, toDateString } from './utils/date';
import { ArchiveView } from './views/ArchiveView';
import { CycleCompleteView } from './views/CycleCompleteView';
import { GridView } from './views/GridView';
import { OnboardingView } from './views/OnboardingView';
import { RecordView } from './views/RecordView';
import type { UserSettings } from './types/record';
import { scheduleDailyNotification, getPendingNotifications, cancelNotification } from './utils/notification';


function App() {
  const { isLoading, hasStoredSettings, updateSettings, settings } = useSettingsStorage();
  const { records, saveRecord, deleteRecord } = useRecordStorage(); 
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const selectedRecord = selectedDate ? records.find((r) => r.date === selectedDate) : null;

  const todayStr = toDateString(new Date());
  const todayRecord = records.find((r) => r.date === todayStr);
  const cycleDays = settings.cycleMode === '30days' ? 30 : 7;
  const cycleEndDate = settings.startDate ? getCycleEndDate(settings.startDate, cycleDays) : null;
  const isCycleEnded = Boolean(cycleEndDate && cycleEndDate < todayStr);
  
  const handleSaveSettings = async (newSettings: UserSettings) => {
    await updateSettings(newSettings);

    if (newSettings.isNotificationEnabled) {
      try {
        console.log("true");
        const isSuccess = await scheduleDailyNotification(
          newSettings.targetHour
        );

        if (!isSuccess) {
          alert('알림 권한이 허용되지 않았어요.');
        }
      } catch (error) {
        console.error('알림 업데이트 실패:', error);
      }
    } else {
      console.log("false");
      try {
        await cancelNotification(1);
      } catch (error) {
        console.error('기존 알림 취소 실패:', error);
      }
    }
  }

  const handleCheckNotifications = async () => {
    try {
        console.log(await getPendingNotifications());
    } catch (error) {
        console.error('알림 조회 실패:', error);
    }
  };

  function handleClose(): void {
    setSelectedDate(null);
  }

  function handleSelectDate(dateStr: string): void {
    setSelectedDate((prev) => prev === dateStr ? null : dateStr);
  }

  if (isLoading) {
    return <div>로딩 중...</div>
  }
  
  if (!hasStoredSettings) {
    return <OnboardingView
      // onSaveSettings={updateSettings}
      onSaveSettings={handleSaveSettings}
      />;
  }

  if (isCycleEnded) {
    return (
      <CycleCompleteView
        currentSettings={settings}
        records={records}
        // onStartNewCycle={updateSettings}
        onStartNewCycle={handleSaveSettings}
      />
    )
  }
  
  return (
    <div>
      메인 화면
      <GridView
        startDate={settings.startDate}
        onSelectDate={handleSelectDate}
        records={records}
        cycleMode={settings.cycleMode}
      />
      <ArchiveView
        records={records}
        onSelectDate={handleSelectDate}
        selectedDate={selectedDate}
        onClearSelection={handleClose}
      />
      {selectedDate &&
        <EmotionDetailCard 
          record={selectedRecord}
          onClose={handleClose}
        />
        }
      
      {todayRecord ? (
        <div>
            <h3>{todayRecord.emotionLabel}</h3>
            {todayRecord.note && (
              <p
                style={{
                  color: "#888",
                  fontStyle: "italic",
                }}
              >
                "{todayRecord.note}"
              </p>
            )}
            <button
              type="button"
              onClick={() => deleteRecord(todayRecord.id)}
            >
              다시쓰기
            </button>
        </div>
      ) : (
        <RecordView
          onSaveRecord={saveRecord}
          targetHour={settings.targetHour} />
      )}
      <button onClick={handleCheckNotifications}>
        예약 알림 확인
      </button>
    </div>
  );
}

export default App
