import React from 'react';
import { StyleSheet } from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Task } from '../app/(tabs)/TaskContext';

interface DraggableTaskListProps {
  tasks: Task[];
  onReorder: (reorderedTasks: Task[]) => void;
  renderTask: (task: Task, drag: () => void, isActive: boolean) => React.ReactNode;
}

export default function DraggableTaskList({
  tasks,
  onReorder,
  renderTask,
}: DraggableTaskListProps) {
  const renderItem = ({ item, drag, isActive }: RenderItemParams<Task>) => {
    return (
      <ScaleDecorator>
        {renderTask(item, drag, isActive)}
      </ScaleDecorator>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <DraggableFlatList
        data={tasks}
        onDragEnd={({ data }) => onReorder(data)}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
