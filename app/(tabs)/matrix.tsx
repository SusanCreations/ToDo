import { router } from 'expo-router'
import React, { useState } from 'react'
import {
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import MatrixDraggable from '../../components/MatrixDraggable'
import { EisenhowerQuadrant, useTasks } from './TaskContext'

interface QuadrantConfig {
  id: EisenhowerQuadrant
  title: string
  subtitle: string
  color: string
  textColor: string
}

const QUADRANTS: QuadrantConfig[] = [
  {
    id: 'urgent-important',
    title: 'IMPORTANT',
    subtitle: 'and URGENT',
    color: '#FFE0B2',
    textColor: '#E65100',
  },
  {
    id: 'urgent-not-important',
    title: 'NOT IMPORTANT',
    subtitle: 'but URGENT',
    color: '#FFF9C4',
    textColor: '#F57F17',
  },
  {
    id: 'not-urgent-important',
    title: 'IMPORTANT',
    subtitle: 'but NOT URGENT',
    color: '#BBDEFB',
    textColor: '#1565C0',
  },
  {
    id: 'not-urgent-not-important',
    title: 'NOT IMPORTANT',
    subtitle: 'and NOT URGENT',
    color: '#F5F5F5',
    textColor: '#757575',
  },
]

export default function Matrix() {
  const {
    tasks,
    updateTask,
    getCategoryColor,
    completeRecurringTask,
    addTask,
    moveTaskToBottom,
    reorderTasks,
  } = useTasks()
  const [showUnassignedModal, setShowUnassignedModal] = useState(false)
  const [currentUnassignedIndex, setCurrentUnassignedIndex] = useState(0)
  const [showFirstModal, setShowFirstModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [selectedQuadrant, setSelectedQuadrant] =
    useState<QuadrantConfig | null>(null)
  const [showQuadrantModal, setShowQuadrantModal] = useState(false)

  // Filter Top 20 tasks only (not completed)
  const top20Tasks = tasks.filter(
    (task) => task.destination === 'today' && !task.completed
  )

  // Get unassigned tasks
  const unassignedTasks = top20Tasks.filter((task) => !task.eisenhowerQuadrant)

  // Get current unassigned task to show in modal
  const currentUnassignedTask = unassignedTasks[currentUnassignedIndex]

  // Get tasks for each quadrant
  const getTasksForQuadrant = (quadrantId: EisenhowerQuadrant) => {
    return top20Tasks.filter((task) => task.eisenhowerQuadrant === quadrantId)
  }

  // Auto-fill Top 20 to maintain 20 tasks (silently, no navigation)
  React.useEffect(() => {
    const top20Count = tasks.filter(
      (t) => t.destination === 'today' && !t.completed
    ).length
    if (top20Count < 20) {
      const generalTasks = tasks.filter(
        (t) => t.destination === 'general' && !t.completed
      )
      const needed = 20 - top20Count
      const tasksToMove = generalTasks.slice(0, needed)

      tasksToMove.forEach((task) => {
        moveTaskToBottom(task.id, { destination: 'today' })
      })
    }
  }, [tasks])

  // Show unassigned modal when there are unassigned tasks
  React.useEffect(() => {
    if (unassignedTasks.length > 0 && !showUnassignedModal) {
      setShowUnassignedModal(true)
      setCurrentUnassignedIndex(0)
    }
  }, [unassignedTasks.length, showUnassignedModal])

  const handleTaskComplete = (task: any) => {
    if (task.completed) {
      updateTask(task.id, { completed: false })
    } else {
      // Check if task is recurring
      if (task.isRecurring) {
        // Handle recurring task - no modal needed
        completeRecurringTask(task.id)

        // Move top General task to bottom of Top 20 and navigate to it
        const generalTasks = tasks.filter(
          (t) => t.destination === 'general' && !t.completed
        )
        if (generalTasks.length > 0) {
          const topGeneralTask = generalTasks[0]
          moveTaskToBottom(topGeneralTask.id, { destination: 'today' })
          router.push(`/?highlight=${topGeneralTask.id}`)
        }
      } else {
        // Non-recurring task - show modal
        setSelectedTask(task)
        setShowFirstModal(true)
      }
    }
  }

  const handleFirstModalOption = (
    option: 'edit' | 'no-edit' | 'add-next' | 'no'
  ) => {
    if (!selectedTask) return

    switch (option) {
      case 'edit':
        // Navigate to add-task page with task data for editing
        updateTask(selectedTask.id, { completed: true })

        // Move top General task to bottom of Top 20
        const generalTasksEdit = tasks.filter(
          (t) => t.destination === 'general' && !t.completed
        )
        if (generalTasksEdit.length > 0) {
          const topGeneralTask = generalTasksEdit[0]
          moveTaskToBottom(topGeneralTask.id, { destination: 'today' })
        }

        setShowFirstModal(false)
        // Navigate to edit - the highlight will happen when user returns to Top 20
        router.push(`/add-task?id=${selectedTask.id}`)
        setSelectedTask(null)
        break

      case 'no-edit':
        // Complete task and create new instance
        updateTask(selectedTask.id, { completed: true })
        setShowFirstModal(false)

        // Create new task with same properties including eisenhowerQuadrant
        addTask({
          title: selectedTask.title,
          category: selectedTask.category,
          description: selectedTask.description,
          destination: 'today',
          addList: selectedTask.addList,
          subTasks: selectedTask.subTasks,
          eisenhowerQuadrant: selectedTask.eisenhowerQuadrant,
        })
        setSelectedTask(null)
        break

      case 'add-next':
        updateTask(selectedTask.id, { completed: true })

        // Move top General task to bottom of Top 20 and navigate to it
        const generalTasksAddNext = tasks.filter(
          (t) => t.destination === 'general' && !t.completed
        )
        if (generalTasksAddNext.length > 0) {
          const topGeneralTask = generalTasksAddNext[0]
          moveTaskToBottom(topGeneralTask.id, { destination: 'today' })
          router.push(`/?highlight=${topGeneralTask.id}`)
        }

        addTask({
          title: selectedTask.title,
          category: selectedTask.category,
          description: selectedTask.description,
          destination: 'today',
          eisenhowerQuadrant: selectedTask.eisenhowerQuadrant,
        })
        setShowFirstModal(false)
        setSelectedTask(null)
        break

      case 'no':
        updateTask(selectedTask.id, { completed: true })

        // Move top General task to bottom of Top 20 and navigate to it
        const generalTasks = tasks.filter(
          (t) => t.destination === 'general' && !t.completed
        )
        if (generalTasks.length > 0) {
          const topGeneralTask = generalTasks[0]
          moveTaskToBottom(topGeneralTask.id, { destination: 'today' })
          router.push(`/?highlight=${topGeneralTask.id}`)
        }

        setShowFirstModal(false)
        setSelectedTask(null)
        break
    }
  }

  const assignTaskToQuadrant = (
    taskId: string,
    quadrant: EisenhowerQuadrant
  ) => {
    updateTask(taskId, { eisenhowerQuadrant: quadrant })

    // Move to next unassigned task or close modal
    if (currentUnassignedIndex < unassignedTasks.length - 1) {
      setCurrentUnassignedIndex(currentUnassignedIndex + 1)
    } else {
      setShowUnassignedModal(false)
      setCurrentUnassignedIndex(0)
    }
  }

  const handleQuadrantPress = (quadrant: QuadrantConfig) => {
    setSelectedQuadrant(quadrant)
    setShowQuadrantModal(true)
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerText}>The Matrix</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Top Navigation Buttons */}
      <View style={styles.topNav}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.push('/add-task')}
        >
          <Text style={styles.navButtonText}>Add a tasks</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.push('/general')}
        >
          <Text style={styles.navButtonText}>General</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.push('/calendar')}
        >
          <Text style={styles.navButtonText}>Calendar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navButton, styles.navButtonActive]}
          onPress={() => router.push('/')}
        >
          <Text style={[styles.navButtonText, styles.navButtonTextActive]}>
            Top 20
          </Text>
        </TouchableOpacity>
      </View>

      {/* Matrix Grid - 2x2 */}
      <MatrixDraggable
        tasks={top20Tasks}
        quadrants={QUADRANTS}
        onTaskMove={(taskId, newQuadrant) => {
          updateTask(taskId, { eisenhowerQuadrant: newQuadrant })
        }}
        onTaskPress={(taskId) => router.push(`/task-view?id=${taskId}`)}
        onTaskComplete={handleTaskComplete}
        onQuadrantPress={handleQuadrantPress}
        getCategoryColor={getCategoryColor}
      />

      {/* Unassigned Task Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showUnassignedModal && currentUnassignedTask !== undefined}
        onRequestClose={() => setShowUnassignedModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Assign Task to Quadrant</Text>

            {currentUnassignedTask && (
              <>
                <View style={styles.taskPreview}>
                  <Text style={styles.taskPreviewTitle}>
                    {currentUnassignedTask.title}
                  </Text>
                  {currentUnassignedTask.category && (
                    <View
                      style={[
                        styles.categoryTag,
                        {
                          backgroundColor: getCategoryColor(
                            currentUnassignedTask.category
                          ),
                        },
                      ]}
                    >
                      <Text style={styles.categoryText}>
                        {currentUnassignedTask.category}
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={styles.modalSubtitle}>
                  Tap a quadrant to assign this task:
                </Text>

                <View style={styles.quadrantSelector}>
                  {QUADRANTS.map((quadrant) => (
                    <TouchableOpacity
                      key={quadrant.id}
                      style={[
                        styles.quadrantOption,
                        {
                          backgroundColor: quadrant.color,
                          borderColor: quadrant.textColor,
                        },
                      ]}
                      onPress={() =>
                        assignTaskToQuadrant(
                          currentUnassignedTask.id,
                          quadrant.id
                        )
                      }
                    >
                      <Text
                        style={[
                          styles.quadrantOptionTitle,
                          { color: quadrant.textColor },
                        ]}
                      >
                        {quadrant.title}
                      </Text>
                      <Text
                        style={[
                          styles.quadrantOptionSubtitle,
                          { color: quadrant.textColor },
                        ]}
                      >
                        {quadrant.subtitle}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.modalProgress}>
                  Task {currentUnassignedIndex + 1} of {unassignedTasks.length}
                </Text>
              </>
            )}

            <TouchableOpacity
              style={styles.skipButton}
              onPress={() => setShowUnassignedModal(false)}
            >
              <Text style={styles.skipButtonText}>Skip for now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Task Completion Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showFirstModal}
        onRequestClose={() => setShowFirstModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Would you like to re-add this task to your Top 20 or General list?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => handleFirstModalOption('edit')}
              >
                <Text
                  style={[styles.modalButtonText, styles.modalButtonTextBlack]}
                >
                  Yes. Continue with EDIT
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => handleFirstModalOption('no-edit')}
              >
                <Text
                  style={[styles.modalButtonText, styles.modalButtonTextBlack]}
                >
                  Yes. Continue without EDIT
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => handleFirstModalOption('add-next')}
              >
                <Text
                  style={[styles.modalButtonText, styles.modalButtonTextBlack]}
                >
                  Add next sub task
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => handleFirstModalOption('no')}
              >
                <Text style={styles.modalButtonText}>No</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Full-Screen Quadrant Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={showQuadrantModal}
        onRequestClose={() => setShowQuadrantModal(false)}
      >
        {selectedQuadrant && (
          <SafeAreaView
            style={[
              styles.fullScreenQuadrant,
              { backgroundColor: selectedQuadrant.color },
            ]}
          >
            {/* Header */}
            <View style={styles.fullScreenHeader}>
              <TouchableOpacity
                onPress={() => setShowQuadrantModal(false)}
                style={styles.backButton}
              >
                <Text style={styles.backButtonText}>←</Text>
              </TouchableOpacity>
              <View style={styles.fullScreenHeaderText}>
                <Text
                  style={[
                    styles.fullScreenTitle,
                    { color: selectedQuadrant.textColor },
                  ]}
                >
                  {selectedQuadrant.title}
                </Text>
                <Text
                  style={[
                    styles.fullScreenSubtitle,
                    { color: selectedQuadrant.textColor },
                  ]}
                >
                  {selectedQuadrant.subtitle}
                </Text>
              </View>
              <View style={styles.headerRight} />
            </View>

            {/* Task List */}
            <GestureHandlerRootView style={styles.fullScreenTaskList}>
              <DraggableFlatList
                data={getTasksForQuadrant(selectedQuadrant.id)}
                onDragEnd={({ data }) => {
                  // Reorder tasks within this quadrant
                  const otherTasks = tasks.filter(
                    (t) =>
                      t.eisenhowerQuadrant !== selectedQuadrant.id ||
                      t.completed ||
                      t.destination !== 'today'
                  )
                  reorderTasks([...data, ...otherTasks])
                }}
                keyExtractor={(item) => item.id}
                renderItem={({
                  item: task,
                  drag,
                  isActive,
                }: RenderItemParams<any>) => (
                  <ScaleDecorator>
                    <TouchableOpacity
                      onLongPress={drag}
                      disabled={isActive}
                      style={[
                        styles.fullScreenTaskRow,
                        isActive && styles.fullScreenTaskRowDragging,
                      ]}
                    >
                      {/* Drag Handle */}
                      <View style={styles.dragHandle}>
                        <Text style={styles.dragHandleIcon}>↕</Text>
                      </View>

                      {/* Checkbox */}
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation()
                          handleTaskComplete(task)
                        }}
                        style={styles.checkboxTouchArea}
                      >
                        <View style={styles.checkbox}>
                          {task.completed && (
                            <Text style={styles.checkmark}>✓</Text>
                          )}
                        </View>
                      </TouchableOpacity>

                      {/* Task Content */}
                      <TouchableOpacity
                        style={styles.taskContent}
                        onPress={() => {
                          setShowQuadrantModal(false)
                          router.push(`/task-view?id=${task.id}`)
                        }}
                      >
                        <Text style={styles.fullScreenTaskText}>
                          {task.title}
                        </Text>
                      </TouchableOpacity>

                      {/* Task Meta (Category) */}
                      <View style={styles.taskMeta}>
                        {task.category && (
                          <View
                            style={[
                              styles.categoryTag,
                              {
                                backgroundColor: getCategoryColor(
                                  task.category
                                ),
                              },
                            ]}
                          >
                            <Text style={styles.categoryText}>
                              {task.category}
                            </Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  </ScaleDecorator>
                )}
              />
            </GestureHandlerRootView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 28,
    color: '#1A1A1A',
    fontWeight: '400',
  },
  headerText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 0.3,
  },
  headerRight: {
    width: 44,
  },
  topNav: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  navButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#333',
    alignItems: 'center',
    backgroundColor: 'white',
    minHeight: 44,
  },
  navButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  navButtonTextActive: {
    color: 'white',
  },
  matrixGrid: {
    flex: 1,
    padding: 16,
  },
  matrixRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  quadrant: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    overflow: 'hidden',
  },
  quadrantLeft: {
    marginRight: 6,
  },
  quadrantRight: {
    marginLeft: 6,
  },
  quadrantTop: {
    marginBottom: 6,
  },
  quadrantBottom: {
    marginTop: 6,
  },
  quadrantHeader: {
    marginBottom: 12,
    alignItems: 'center',
  },
  quadrantTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  quadrantSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    opacity: 0.8,
  },
  quadrantTaskList: {
    flex: 1,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
    marginBottom: 2,
  },
  taskItemDragging: {
    opacity: 0.7,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  dragHandle: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    justifyContent: 'center',
    marginRight: 6,
  },
  dragHandleIcon: {
    fontSize: 14,
    color: '#666',
  },
  checkboxTouchArea: {
    padding: 2,
    marginRight: 6,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  checkmark: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: 'bold',
  },
  taskContent: {
    flex: 1,
    overflow: 'hidden',
  },
  taskText: {
    fontSize: 13,
    color: '#1A1A1A',
    fontWeight: '400',
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1A1A1A',
    opacity: 0.8,
  },
  axisLabelLeft: {
    position: 'absolute',
    left: 0,
    top: '50%',
    transform: [{ translateY: -50 }, { rotate: '-90deg' }],
  },
  axisLabelBottom: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    transform: [{ translateX: -30 }],
  },
  axisText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  taskPreview: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  taskPreviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  quadrantSelector: {
    gap: 12,
    marginBottom: 16,
  },
  quadrantOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  quadrantOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  quadrantOptionSubtitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalProgress: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginBottom: 12,
  },
  skipButton: {
    padding: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
  },
  modalButtons: {
    gap: 12,
  },
  modalButton: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: '#A5D6A7',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  modalButtonTextBlack: {
    color: '#333',
  },
  moreTasksText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  fullScreenQuadrant: {
    flex: 1,
  },
  fullScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  fullScreenHeaderText: {
    alignItems: 'center',
  },
  fullScreenTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  fullScreenSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  fullScreenTaskList: {
    flex: 1,
  },
  fullScreenTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    minHeight: 56,
  },
  fullScreenTaskRowDragging: {
    opacity: 0.9,
    backgroundColor: '#F5F5F5',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fullScreenTaskText: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 22,
    fontWeight: '400',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 12,
  },
})
