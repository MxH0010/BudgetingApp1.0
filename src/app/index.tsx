import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView, 
  TextInput, 
  ImageBackground
} from 'react-native';

interface SavedNote {
  id: string;
  text: string;
  timestamp: string;
}

export default function IndexScreen() {
  // State Management 
  const [expression, setExpression] = useState<string>('0');
  const [history, setHistory] = useState<string[]>([]);
  const [activeScreen, setActiveScreen] = useState<'calc' | 'history' | 'notes'>('calc');
  
  // Note-taking State
  const [currentNote, setCurrentNote] = useState<string>('');
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);

  // Calculator
  const handlePress = (val: string) => {
    if (expression === '0' || expression === 'Error') {
      setExpression(val);
    } else {
      setExpression(expression + val);
    }
  };

  const calculate = () => {
    try {
      // Note: using new Function is generally discouraged in production apps for security reasons, 
      // but it works for simple calculations here.
      const result = new Function('return ' + expression)();
      const finalResult = Number.isInteger(result) 
        ? result 
        : parseFloat(result.toFixed(8));

      setHistory(prevHistory => [...prevHistory, `${expression} = ${finalResult}`]);
      setExpression(String(finalResult));
    } catch (error) {
      setExpression('Error');
    }
  };

  const clear = () => {
    setExpression('0');
  };

  const deleteLast = () => {
    if (expression === 'Error') {
      setExpression('0');
    } else if (expression.length > 1) {
      setExpression(expression.slice(0, -1));
    } else {
      setExpression('0');
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  // Notes 
  const handleSaveNote = () => {
    if (!currentNote.trim()) return; 

    const newNote: SavedNote = {
      id: Date.now().toString(),
      text: currentNote.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setSavedNotes(prev => [newNote, ...prev]);
    setCurrentNote(''); // Reset editor after saving
  };

  const handleDeleteSavedNote = (id: string) => {
    setSavedNotes(prev => prev.filter(note => note.id !== id));
  };

  // Reusable Button Component
  const Button = ({ 
    title, 
    onPress, 
    isAction = false 
  }: { 
    title: string; 
    onPress: () => void; 
    isAction?: boolean; 
  }) => (
    <TouchableOpacity 
      style={[styles.button, isAction && styles.actionButton]} 
      onPress={onPress}
    >
      <Text style={[styles.buttonText, isAction && styles.actionButtonText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ImageBackground 
      source={{ uri: 'https://www.shutterstock.com/shutterstock/videos/9450071/thumb/1.jpg?ip=x480' }} 
      style={styles.backgroundImage}
      resizeMode="stretch" 
    >
      <SafeAreaView style={styles.container}>
        
        {/* 1. Left Side Menu */}
        <View style={styles.sideMenu}>
          <TouchableOpacity 
            style={[styles.menuItem, activeScreen === 'calc' && styles.activeMenuItem]} 
            onPress={() => setActiveScreen('calc')}
          >
            <Text style={styles.menuItemText}>Calc</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, activeScreen === 'history' && styles.activeMenuItem]} 
            onPress={() => setActiveScreen('history')}
          >
            <Text style={styles.menuItemText}>History</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.menuItem, activeScreen === 'notes' && styles.activeMenuItem]} 
            onPress={() => setActiveScreen('notes')}
          >
            <Text style={styles.menuItemText}>Notes</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Main Content Area */}
        <View style={styles.mainArea}>
          
          <View style={styles.headerContainer}>
            <Text style={styles.headerText}>Calculator</Text>
            <Text style={styles.subHeaderText}> </Text>
          </View>e

          {/*SCREEN 1: HISTORY VIEW*/}
          {activeScreen === 'history' && (
            <View style={styles.contentWrapper}>
              <View style={styles.sectionHeader}>
                <TouchableOpacity 
                  style={styles.backButton} 
                  onPress={() => setActiveScreen('calc')}
                >
                  <Text style={styles.backButtonText}>← Calc</Text>
                </TouchableOpacity>

                <Text style={styles.sectionTitle}>History</Text>

                {history.length > 0 ? (
                  <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
                    <Text style={styles.clearText}>Clear</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.headerSpacer} />
                )}
              </View>

              <ScrollView style={styles.scrollContainer} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
                {history.length === 0 ? (
                  <Text style={styles.emptyText}>No history yet.</Text>
                ) : (
                  history.map((item, index) => (
                    <Text key={index} style={styles.historyText}>{item}</Text>
                  ))
                )}
              </ScrollView>
            </View>
          )}

          {/*SCREEN 2: NOTES VIEW*/}
          {activeScreen === 'notes' && (
            <View style={styles.contentWrapper}>
              <View style={styles.sectionHeader}>
                <TouchableOpacity 
                  style={styles.backButton} 
                  onPress={() => setActiveScreen('calc')}
                >
                  <Text style={styles.backButtonText}>← Calc</Text>
                </TouchableOpacity>

                <Text style={styles.sectionTitle}>Notes</Text>

                <TouchableOpacity 
                  style={[styles.saveButton, !currentNote.trim() && styles.disabledButton]} 
                  onPress={handleSaveNote}
                  disabled={!currentNote.trim()}
                >
                  <Text style={styles.saveButtonText}>Save Note</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.scrollContainer} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
                {/* Active Note Input Box */}
                <TextInput
                  style={styles.notesInput}
                  multiline
                  placeholder="Type a note or equation here..."
                  placeholderTextColor="#666666"
                  value={currentNote}
                  onChangeText={setCurrentNote}
                  textAlignVertical="top"
                />

                {/* Saved Notes Feed */}
                <Text style={styles.savedSectionTitle}>Saved Notes ({savedNotes.length})</Text>
                
                {savedNotes.length === 0 ? (
                  <Text style={styles.emptyText}>No saved notes yet.</Text>
                ) : (
                  savedNotes.map((note) => (
                    <View key={note.id} style={styles.noteCard}>
                      <View style={styles.noteCardHeader}>
                        <Text style={styles.noteTime}>{note.timestamp}</Text>
                        <TouchableOpacity onPress={() => handleDeleteSavedNote(note.id)}>
                          <Text style={styles.deleteNoteText}>Delete</Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.noteCardBody}>{note.text}</Text>
                    </View>
                  ))
                )}
              </ScrollView>
            </View>
          )}

          {/*CALCULATOR VIEW */}
          {activeScreen === 'calc' && (
            <View style={styles.calculatorContainer}>
              <View style={styles.displayContainer}>
                <Text style={styles.displayText} numberOfLines={2} adjustsFontSizeToFit>
                  {expression}
                </Text>
              </View>
              
              <View style={styles.row}>
                <Button title="C" onPress={clear} isAction />
                <Button title="(" onPress={() => handlePress('(')} isAction />
                <Button title=")" onPress={() => handlePress(')')} isAction />
                <Button title="/" onPress={() => handlePress('/')} isAction />
              </View>
              <View style={styles.row}>
                <Button title="7" onPress={() => handlePress('7')} />
                <Button title="8" onPress={() => handlePress('8')} />
                <Button title="9" onPress={() => handlePress('9')} />
                <Button title="*" onPress={() => handlePress('*')} isAction />
              </View>
              <View style={styles.row}>
                <Button title="4" onPress={() => handlePress('4')} />
                <Button title="5" onPress={() => handlePress('5')} />
                <Button title="6" onPress={() => handlePress('6')} />
                <Button title="-" onPress={() => handlePress('-')} isAction />
              </View>
              <View style={styles.row}>
                <Button title="1" onPress={() => handlePress('1')} />
                <Button title="2" onPress={() => handlePress('2')} />
                <Button title="3" onPress={() => handlePress('3')} />
                <Button title="+" onPress={() => handlePress('+')} isAction />
              </View>
              <View style={styles.row}>
                <Button title="0" onPress={() => handlePress('0')} />
                <Button title="." onPress={() => handlePress('.')} />
                <Button title="Del" onPress={deleteLast} />
                <Button title="=" onPress={calculate} isAction />
              </View>
            </View>
          )}

        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1, 
  },
  container: {
    flex: 1, 
    flexDirection: 'row', 
    backgroundColor: 'transparent',
  },
  sideMenu: {
    width: 80, 
    backgroundColor: 'rgba(0, 0, 0, 0.7)', 
    paddingTop: 40,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#333',
  },
  menuItem: {
    paddingVertical: 15,
    paddingHorizontal: 5,
    width: '100%',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  activeMenuItem: {
    backgroundColor: '#333', 
  },
  menuItemText: {
    color: '#ffffff',
    fontSize: 14,
  },
  mainArea: {
    flex: 1, 
  },
  headerContainer: {
    paddingTop: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subHeaderText: {
    color: '#aaaaaa',
    fontSize: 16,
  },
  contentWrapper: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backButton: {
    backgroundColor: '#333333',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  backButtonText: {
    color: '#ff9500',
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#ff9500',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  disabledButton: {
    backgroundColor: '#444444',
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  clearButton: {
    backgroundColor: '#333333',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  clearText: {
    color: '#ff453a',
    fontSize: 14,
    fontWeight: '600',
  },
  headerSpacer: {
    width: 50, 
  },
  scrollContainer: {
    flex: 1,
  },
  emptyText: {
    color: '#888888',
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
  },
  historyText: {
    color: '#ffffff',
    fontSize: 24,
    marginBottom: 15,
    textAlign: 'right', 
  },
  notesInput: {
    height: 120,
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 15,
    color: '#ffffff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333333',
    marginBottom: 20,
  },
  savedSectionTitle: {
    color: '#ff9500',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  noteCard: {
    backgroundColor: '#1c1c1e',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2c2c2e',
  },
  noteCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  noteTime: {
    color: '#888888',
    fontSize: 12,
  },
  deleteNoteText: {
    color: '#ff453a',
    fontSize: 12,
    fontWeight: '600',
  },
  noteCardBody: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 22,
  },
  calculatorContainer: {
    flex: 1, 
    justifyContent: 'flex-end', 
    paddingBottom: 20,
  },
  displayContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 20,
    minHeight: 120,
  },
  displayText: {
    color: '#ffffff',
    fontSize: 60,
    fontWeight: '300',
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  button: {
    backgroundColor: '#333333', 
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15, 
    margin: 4,
    borderRadius: 10,
  },
  actionButton: {
    backgroundColor: '#ff0000', 
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 22, 
  },
  actionButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});