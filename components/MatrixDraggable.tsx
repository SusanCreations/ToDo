import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Task, EisenhowerQuadrant } from '../app/(tabs)/TaskContext';

interface MatrixDraggableProps {
  tasks: Task[];
  quadrants: Array<{
    id: EisenhowerQuadrant;
    title: string;
    subtitle: string;
    color: string;
    textColor: string;
  }>;
  onTaskMove: (taskId: string, newQuadrant: EisenhowerQuadrant) => void;
  onTaskPress: (taskId: string) => void;
  onTaskComplete: (task: Task) => void;
  onQuadrantPress: (quadrant: any) => void;
  getCategoryColor: (category: string) => string;
}

export default function MatrixDraggable({
  tasks,
  quadrants,
  onTaskPress,
  onTaskComplete,
  onQuadrantPress,
}: MatrixDraggableProps) {
  const containerRef = useRef<View>(null);

  const getTasksForQuadrant = (quadrantId: EisenhowerQuadrant) => {
    return tasks.filter(task => task.eisenhowerQuadrant === quadrantId);
  };

  const renderTaskItem = (task: Task) => {
    return (
      <View
        key={task.id}
        style={styles.taskItem}
      >
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onTaskComplete(task);
          }}
          style={styles.checkboxTouchArea}
        >
          <View style={styles.checkbox}>
            {task.completed && <Text style={styles.checkmark}>✓</Text>}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.taskContent}
          onPress={() => onTaskPress(task.id)}
        >
          <Text style={styles.taskText} numberOfLines={1}>
            {task.title}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View ref={containerRef} style={styles.container}>
      <View style={styles.grid}>
        {/* Top Row */}
        <View style={styles.row}>
          {[quadrants[0], quadrants[1]].map((quadrant, index) => {
            const isLeft = index === 0;
            const quadrantTasks = getTasksForQuadrant(quadrant.id);

            return (
              <View
                key={quadrant.id}
                style={[
                  styles.quadrant,
                  { backgroundColor: quadrant.color },
                  isLeft ? styles.quadrantLeft : styles.quadrantRight,
                  styles.quadrantTop,
                ]}
              >
                <TouchableOpacity
                  style={styles.quadrantHeader}
                  activeOpacity={0.7}
                  onPress={() => onQuadrantPress(quadrant)}
                >
                  <Text style={[styles.quadrantTitle, { color: quadrant.textColor }]}>
                    {quadrant.title}
                  </Text>
                  <Text style={[styles.quadrantSubtitle, { color: quadrant.textColor }]}>
                    {quadrant.subtitle}
                  </Text>
                </TouchableOpacity>
                <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
                  {quadrantTasks.map(task => renderTaskItem(task))}
                </ScrollView>
              </View>
            );
          })}
        </View>

        {/* Bottom Row */}
        <View style={styles.row}>
          {[quadrants[2], quadrants[3]].map((quadrant, index) => {
            const isLeft = index === 0;
            const quadrantTasks = getTasksForQuadrant(quadrant.id);

            return (
              <View
                key={quadrant.id}
                style={[
                  styles.quadrant,
                  { backgroundColor: quadrant.color },
                  isLeft ? styles.quadrantLeft : styles.quadrantRight,
                  styles.quadrantBottom,
                ]}
              >
                <TouchableOpacity
                  style={styles.quadrantHeader}
                  activeOpacity={0.7}
                  onPress={() => onQuadrantPress(quadrant)}
                >
                  <Text style={[styles.quadrantTitle, { color: quadrant.textColor }]}>
                    {quadrant.title}
                  </Text>
                  <Text style={[styles.quadrantSubtitle, { color: quadrant.textColor }]}>
                    {quadrant.subtitle}
                  </Text>
                </TouchableOpacity>
                <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
                  {quadrantTasks.map(task => renderTaskItem(task))}
                </ScrollView>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  grid: {
    flex: 1,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  quadrant: {
    flex: 1,
    padding: 8,
  },
  quadrantLeft: {
    borderRightWidth: 1,
    borderRightColor: 'rgba(0, 0, 0, 0.1)',
  },
  quadrantRight: {
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(0, 0, 0, 0.1)',
  },
  quadrantTop: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  quadrantBottom: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  quadrantHeader: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  quadrantTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  quadrantSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
    opacity: 0.8,
  },
  taskList: {
    flex: 1,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 6,
    marginBottom: 4,
    backgroundColor: 'white',
    borderRadius: 6,
    minHeight: 40,
  },
  checkboxTouchArea: {
    padding: 4,
    marginRight: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  checkmark: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  taskContent: {
    flex: 1,
    overflow: 'hidden',
  },
  taskText: {
    fontSize: 14,
    color: '#1A1A1A',
    fontWeight: '500',
  },
});
