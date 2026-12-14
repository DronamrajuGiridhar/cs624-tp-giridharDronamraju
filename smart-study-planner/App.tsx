
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import { StatusBar } from 'expo-status-bar';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Assignment = {
  id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  done: boolean;
};

type Session = {
  id: string;
  subject: string;
  date: string;
  time: string;
  duration: number;
  notes: string;
};

type Data = {
  assignments: Assignment[];
  sessions: Session[];
};

type ContextType = {
  assignments: Assignment[];
  sessions: Session[];
  addA: (assignment: Omit<Assignment, 'id'>) => void;
  editA: (id: string, assignment: Partial<Assignment>) => void;
  delA: (id: string) => void;
  toggleA: (id: string) => void;
  addS: (session: Omit<Session, 'id'>) => void;
  editS: (id: string, session: Partial<Session>) => void;
  delS: (id: string) => void;
  clear: () => void;
};

// --------------------------------------------------
// COLORS AND NAVIGATION
// --------------------------------------------------

const C = {
  primary: '#5146E5',
  bg: '#F5F6FB',
  text: '#182033',
  muted: '#788196',
  line: '#E5E8F0',
  green: '#16865B',
  orange: '#C77719',
  red: '#C24141',
};

const STORAGE_KEY = '@ssp-data';

const Context = createContext<ContextType | null>(null);

const useData = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useData must be used inside AppProvider');
  }

  return context;
};

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const uid = () =>
  Date.now().toString() + Math.random().toString(36).slice(2, 7);

const todayString = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// --------------------------------------------------
// APP DATA PROVIDER
// --------------------------------------------------

function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>({
    assignments: [],
    sessions: [],
  });

  const [ready, setReady] = useState(false);

  // Load previously saved data.
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedData) {
          const parsedData = JSON.parse(savedData);

          setData({
            assignments: Array.isArray(parsedData.assignments)
              ? parsedData.assignments
              : [],
            sessions: Array.isArray(parsedData.sessions)
              ? parsedData.sessions
              : [],
          });
        }
      } catch (error) {
        console.warn('Unable to load saved data:', error);

        Alert.alert(
          'Storage error',
          'Your saved data could not be loaded.',
        );
      } finally {
        setReady(true);
      }
    };

    loadData();
  }, []);

  // Automatically save data whenever it changes.
  useEffect(() => {
    if (!ready) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(
      (error) => {
        console.warn('Unable to save data:', error);
      },
    );
  }, [data, ready]);

  // Assignment operations.
  const addA = (assignment: Omit<Assignment, 'id'>) => {
    setData((previous) => ({
      ...previous,
      assignments: [
        { ...assignment, id: uid() },
        ...previous.assignments,
      ],
    }));
  };

  const editA = (id: string, assignment: Partial<Assignment>) => {
    setData((previous) => ({
      ...previous,
      assignments: previous.assignments.map((item) =>
        item.id === id ? { ...item, ...assignment } : item,
      ),
    }));
  };

  const delA = (id: string) => {
    setData((previous) => ({
      ...previous,
      assignments: previous.assignments.filter(
        (item) => item.id !== id,
      ),
    }));
  };

  const toggleA = (id: string) => {
    setData((previous) => ({
      ...previous,
      assignments: previous.assignments.map((item) =>
        item.id === id
          ? { ...item, done: !item.done }
          : item,
      ),
    }));
  };

  // Study session operations.
  const addS = (session: Omit<Session, 'id'>) => {
    setData((previous) => ({
      ...previous,
      sessions: [
        { ...session, id: uid() },
        ...previous.sessions,
      ],
    }));
  };

  const editS = (id: string, session: Partial<Session>) => {
    setData((previous) => ({
      ...previous,
      sessions: previous.sessions.map((item) =>
        item.id === id ? { ...item, ...session } : item,
      ),
    }));
  };

  const delS = (id: string) => {
    setData((previous) => ({
      ...previous,
      sessions: previous.sessions.filter(
        (item) => item.id !== id,
      ),
    }));
  };

  // Clear all saved data.
  const clear = () => {
    Alert.alert(
      'Clear all data?',
      'This will permanently delete all assignments and study sessions stored on this device.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(STORAGE_KEY);

              setData({
                assignments: [],
                sessions: [],
              });

              Alert.alert(
                'Data cleared',
                'All local application data has been deleted.',
              );
            } catch (error) {
              console.warn('Unable to clear data:', error);

              Alert.alert(
                'Error',
                'Unable to clear the saved data.',
              );
            }
          },
        },
      ],
    );
  };

  const api: ContextType = {
    ...data,
    addA,
    editA,
    delA,
    toggleA,
    addS,
    editS,
    delS,
    clear,
  };

  return (
    <Context.Provider value={api}>
      {children}
    </Context.Provider>
  );
}

// --------------------------------------------------
// REUSABLE UI COMPONENTS
// --------------------------------------------------

function Page({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{
        padding: 17,
        paddingBottom: 35,
        gap: 14,
      }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        fontSize: 26,
        fontWeight: '900',
        color: C.text,
      }}
    >
      {children}
    </Text>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: C.line,
        gap: 9,
      }}
    >
      {children}
    </View>
  );
}

function Btn({
  title,
  onPress,
  kind = 'main',
}: {
  title: string;
  onPress: () => void;
  kind?: 'main' | 'soft' | 'danger';
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={{
        padding: 12,
        paddingHorizontal: 15,
        borderRadius: 11,
        backgroundColor:
          kind === 'main'
            ? C.primary
            : kind === 'danger'
              ? '#FDECEC'
              : '#EEEDFF',
        alignItems: 'center',
      }}
    >
      <Text
        style={{
          fontWeight: '800',
          color:
            kind === 'main'
              ? 'white'
              : kind === 'danger'
                ? C.red
                : C.primary,
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Txt({
  label,
  value,
  onChangeText,
  placeholder,
  multi = false,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multi?: boolean;
  keyboardType?: 'default' | 'numeric';
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text
        style={{
          fontWeight: '800',
          color: C.text,
          fontSize: 12,
        }}
      >
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multi}
        keyboardType={keyboardType}
        placeholderTextColor="#A0A6B5"
        style={{
          borderWidth: 1,
          borderColor: C.line,
          borderRadius: 11,
          padding: 12,
          backgroundColor: 'white',
          color: C.text,
          minHeight: multi ? 80 : 45,
          textAlignVertical: multi ? 'top' : 'center',
        }}
      />
    </View>
  );
}

function Header({
  title,
  sub,
}: {
  title: string;
  sub: string;
}) {
  return (
    <View style={{ gap: 4 }}>
      <H>{title}</H>

      <Text style={{ color: C.muted }}>
        {sub}
      </Text>
    </View>
  );
}

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

function Dashboard({ navigation }: any) {
  const { assignments, sessions } = useData();

  const done = assignments.filter((a) => a.done).length;

  const pct = assignments.length
    ? Math.round((done / assignments.length) * 100)
    : 0;

  const today = todayString();

  const upcoming = assignments
    .filter((a) => !a.done)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const plans = sessions
    .filter((s) => s.date >= today)
    .sort((a, b) =>
      (a.date + a.time).localeCompare(b.date + b.time),
    )
    .slice(0, 4);

  return (
    <Page>
      <Header
        title="Smart Study Planner ✦"
        sub={new Date().toDateString()}
      />

      <Card>
        <Text style={{ color: C.primary, fontWeight: '800' }}>
          YOUR STUDY OVERVIEW
        </Text>

        <Text
          style={{
            fontSize: 32,
            fontWeight: '900',
            color: C.text,
          }}
        >
          {pct}% complete
        </Text>

        <View
          style={{
            height: 9,
            backgroundColor: '#E8E7FF',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: 9,
              width: `${pct}%`,
              backgroundColor: C.primary,
            }}
          />
        </View>

        <Text style={{ color: C.muted }}>
          {done} of {assignments.length} assignments completed
        </Text>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          ['Tasks', assignments.length],
          ['Pending', assignments.length - done],
          ['Done', done],
        ].map(([label, value]: any) => (
          <View
            key={label}
            style={{
              flex: 1,
              backgroundColor: 'white',
              padding: 13,
              borderRadius: 13,
            }}
          >
            <Text
              style={{
                fontSize: 23,
                fontWeight: '900',
                color: C.text,
              }}
            >
              {value}
            </Text>

            <Text style={{ fontSize: 11, color: C.muted }}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      <Header
        title="Upcoming deadlines"
        sub="Your next assignments"
      />

      <Card>
        {upcoming.length ? (
          upcoming.map((a) => (
            <View
              key={a.id}
              style={{
                paddingVertical: 6,
                borderBottomWidth: 1,
                borderColor: C.line,
              }}
            >
              <Text style={{ fontWeight: '800', color: C.text }}>
                {a.title}
              </Text>

              <Text style={{ color: C.muted, fontSize: 12 }}>
                {a.subject} · Due {a.dueDate}
              </Text>
            </View>
          ))
        ) : (
          <Text style={{ color: C.muted }}>
            No pending assignments. Add a task to get started.
          </Text>
        )}
      </Card>

      <Header
        title="Study sessions"
        sub="Your upcoming study plan"
      />

      <Card>
        {plans.length ? (
          plans.map((s) => (
            <View
              key={s.id}
              style={{
                paddingVertical: 6,
                borderBottomWidth: 1,
                borderColor: C.line,
              }}
            >
              <Text style={{ fontWeight: '800', color: C.text }}>
                {s.subject}
              </Text>

              <Text style={{ color: C.muted, fontSize: 12 }}>
                {s.date} · {s.time} · {s.duration} min
              </Text>
            </View>
          ))
        ) : (
          <Text style={{ color: C.muted }}>
            No upcoming sessions planned.
          </Text>
        )}
      </Card>

      <Btn
        title="+ Add assignment"
        onPress={() => navigation.navigate('AssignmentForm')}
      />
    </Page>
  );
}

// --------------------------------------------------
// ASSIGNMENTS
// --------------------------------------------------

function Assignments({ navigation }: any) {
  const { assignments, toggleA, delA } = useData();

  const [filter, setFilter] = useState<'All' | 'Pending' | 'Done'>(
    'All',
  );

  const list = assignments.filter((a) => {
    if (filter === 'All') return true;
    if (filter === 'Done') return a.done;
    return !a.done;
  });

  return (
    <Page>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Header
          title="Assignments"
          sub={`${assignments.length} tasks`}
        />

        <Btn
          title="+ Add"
          onPress={() => navigation.navigate('AssignmentForm')}
        />
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['All', 'Pending', 'Done'] as const).map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setFilter(item)}
            style={{
              backgroundColor:
                filter === item ? C.primary : 'white',
              padding: 10,
              borderRadius: 20,
            }}
          >
            <Text
              style={{
                color: filter === item ? 'white' : C.muted,
                fontWeight: '800',
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {list.length ? (
        list.map((a) => (
          <Card key={a.id}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '900',
                    color: C.text,
                    textDecorationLine: a.done
                      ? 'line-through'
                      : 'none',
                  }}
                >
                  {a.title}
                </Text>

                <Text style={{ color: C.muted }}>
                  {a.subject} · Due {a.dueDate}
                </Text>
              </View>

              <Text
                style={{
                  color: a.done ? C.green : C.orange,
                  fontWeight: '800',
                }}
              >
                {a.done ? 'DONE' : 'PENDING'}
              </Text>
            </View>

            {!!a.description && (
              <Text style={{ color: C.muted }}>
                {a.description}
              </Text>
            )}

            <View style={{ flexDirection: 'row', gap: 7 }}>
              <View style={{ flex: 1 }}>
                <Btn
                  title={a.done ? 'Reopen' : '✓ Complete'}
                  kind="soft"
                  onPress={() => toggleA(a.id)}
                />
              </View>

              <Btn
                title="Edit"
                kind="soft"
                onPress={() =>
                  navigation.navigate('AssignmentForm', {
                    id: a.id,
                  })
                }
              />

              <Btn
                title="Delete"
                kind="danger"
                onPress={() =>
                  Alert.alert(
                    'Delete assignment?',
                    'This assignment will be permanently deleted.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => delA(a.id),
                      },
                    ],
                  )
                }
              />
            </View>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={{ color: C.muted }}>
            No assignments in this view. Add one to begin.
          </Text>
        </Card>
      )}
    </Page>
  );
}

// --------------------------------------------------
// ASSIGNMENT FORM
// --------------------------------------------------

function AssignmentForm({ navigation, route }: any) {
  const { assignments, addA, editA } = useData();

  const old = assignments.find(
    (a) => a.id === route.params?.id,
  );

  const [title, setTitle] = useState(old?.title || '');
  const [subject, setSubject] = useState(old?.subject || '');
  const [description, setDescription] = useState(
    old?.description || '',
  );

  const [dueDate, setDueDate] = useState(
    old?.dueDate || todayString(),
  );

  const save = () => {
    if (
      !title.trim() ||
      !subject.trim() ||
      !isValidDate(dueDate)
    ) {
      Alert.alert(
        'Check fields',
        'Enter a title, subject, and a valid date in YYYY-MM-DD format.',
      );
      return;
    }

    const value = {
      title: title.trim(),
      subject: subject.trim(),
      description: description.trim(),
      dueDate,
      done: old?.done || false,
    };

    if (old) {
      editA(old.id, value);
    } else {
      addA(value);
    }

    navigation.goBack();
  };

  return (
    <Page>
      <Card>
        <Txt
          label="Assignment title *"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Research paper"
        />

        <Txt
          label="Subject / course *"
          value={subject}
          onChangeText={setSubject}
          placeholder="e.g. CS624"
        />

        <Txt
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Notes or instructions"
          multi
        />

        <Txt
          label="Due date * (YYYY-MM-DD)"
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="2026-12-20"
        />

        <Btn
          title={old ? 'Save changes' : 'Create assignment'}
          onPress={save}
        />
      </Card>
    </Page>
  );
}

// --------------------------------------------------
// STUDY PLANNER
// --------------------------------------------------

function Planner({ navigation }: any) {
  const { sessions, delS } = useData();

  const today = todayString();

  const list = [...sessions].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );

  const upcomingCount = sessions.filter(
    (s) => s.date >= today,
  ).length;

  return (
    <Page>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Header
          title="Study planner"
          sub="Plan focused study time"
        />

        <Btn
          title="+ Add"
          onPress={() => navigation.navigate('SessionForm')}
        />
      </View>

      <Card>
        <Text
          style={{
            fontSize: 28,
            fontWeight: '900',
            color: C.primary,
          }}
        >
          {upcomingCount}
        </Text>

        <Text style={{ color: C.muted }}>
          upcoming sessions
        </Text>
      </Card>

      {list.length ? (
        list.map((s) => (
          <Card key={s.id}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '900',
                color: C.text,
              }}
            >
              {s.subject}
            </Text>

            <Text style={{ color: C.muted }}>
              {s.date} · {s.time} · {s.duration} minutes
            </Text>

            {!!s.notes && (
              <Text style={{ color: C.muted }}>
                {s.notes}
              </Text>
            )}

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                gap: 8,
              }}
            >
              <Btn
                title="Edit"
                kind="soft"
                onPress={() =>
                  navigation.navigate('SessionForm', {
                    id: s.id,
                  })
                }
              />

              <Btn
                title="Delete"
                kind="danger"
                onPress={() =>
                  Alert.alert(
                    'Delete session?',
                    'This study session will be permanently deleted.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => delS(s.id),
                      },
                    ],
                  )
                }
              />
            </View>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={{ color: C.muted }}>
            No study sessions yet. Plan your first session.
          </Text>
        </Card>
      )}
    </Page>
  );
}

// --------------------------------------------------
// STUDY SESSION FORM
// --------------------------------------------------

function SessionForm({ navigation, route }: any) {
  const { sessions, addS, editS } = useData();

  const old = sessions.find(
    (s) => s.id === route.params?.id,
  );

  const [subject, setSubject] = useState(old?.subject || '');
  const [date, setDate] = useState(old?.date || todayString());
  const [time, setTime] = useState(old?.time || '09:00');

  const [duration, setDuration] = useState(
    String(old?.duration || 60),
  );

  const [notes, setNotes] = useState(old?.notes || '');

  const save = () => {
    const n = Number(duration);

    if (
      !subject.trim() ||
      !isValidDate(date) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      !Number.isInteger(n) ||
      n < 5 ||
      n > 720
    ) {
      Alert.alert(
        'Check fields',
        'Enter a subject, valid date, 24-hour time, and duration from 5 to 720 minutes.',
      );
      return;
    }

    const value = {
      subject: subject.trim(),
      date,
      time,
      duration: n,
      notes: notes.trim(),
    };

    if (old) {
      editS(old.id, value);
    } else {
      addS(value);
    }

    navigation.goBack();
  };

  return (
    <Page>
      <Card>
        <Txt
          label="Subject / topic *"
          value={subject}
          onChangeText={setSubject}
          placeholder="e.g. Algorithms"
        />

        <Txt
          label="Date * (YYYY-MM-DD)"
          value={date}
          onChangeText={setDate}
          placeholder="2026-12-20"
        />

        <Txt
          label="Start time * (24-hour HH:MM)"
          value={time}
          onChangeText={setTime}
          placeholder="09:00"
        />

        <Txt
          label="Duration in minutes *"
          value={duration}
          onChangeText={setDuration}
          keyboardType="numeric"
        />

        <Txt
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          multi
        />

        <Btn
          title={old ? 'Save changes' : 'Create study session'}
          onPress={save}
        />
      </Card>
    </Page>
  );
}

// --------------------------------------------------
// PROGRESS
// --------------------------------------------------

function Progress() {
  const { assignments, sessions } = useData();

  const done = assignments.filter((a) => a.done).length;
  const pending = assignments.length - done;

  const today = todayString();

  const overdue = assignments.filter(
    (a) => !a.done && a.dueDate < today,
  ).length;

  const pct = assignments.length
    ? Math.round((done / assignments.length) * 100)
    : 0;

  const mins = sessions.reduce(
    (total, session) => total + session.duration,
    0,
  );

  return (
    <Page>
      <Header
        title="Your progress"
        sub="A summary of your planner activity"
      />

      <Card>
        <Text
          style={{
            fontSize: 42,
            fontWeight: '900',
            color: C.primary,
            textAlign: 'center',
          }}
        >
          {pct}%
        </Text>

        <Text
          style={{
            color: C.muted,
            textAlign: 'center',
          }}
        >
          assignment completion
        </Text>

        <View
          style={{
            height: 9,
            backgroundColor: '#E8E7FF',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: 9,
              width: `${pct}%`,
              backgroundColor: C.primary,
            }}
          />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          ['Completed', done, C.green],
          ['Pending', pending, C.orange],
        ].map(([label, value, color]: any) => (
          <View style={{ flex: 1 }} key={label}>
            <Card>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: '900',
                  color,
                }}
              >
                {value}
              </Text>

              <Text style={{ color: C.muted }}>
                {label}
              </Text>
            </Card>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          ['Overdue', overdue, C.red],
          ['Sessions', sessions.length, C.primary],
        ].map(([label, value, color]: any) => (
          <View style={{ flex: 1 }} key={label}>
            <Card>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: '900',
                  color,
                }}
              >
                {value}
              </Text>

              <Text style={{ color: C.muted }}>
                {label}
              </Text>
            </Card>
          </View>
        ))}
      </View>

      <Card>
        <Text style={{ fontWeight: '900', color: C.text }}>
          Planned study time
        </Text>

        <Text
          style={{
            fontSize: 28,
            fontWeight: '900',
            color: C.primary,
          }}
        >
          {Math.floor(mins / 60)}h {mins % 60}m
        </Text>

        <Text style={{ color: C.muted, fontSize: 12 }}>
          Total duration of saved sessions.
        </Text>
      </Card>

      <Text style={{ color: C.muted, fontSize: 11 }}>
        These metrics summarize records entered in the app.
        They do not measure grades or academic achievement.
      </Text>
    </Page>
  );
}

// --------------------------------------------------
// SETTINGS
// --------------------------------------------------

function Settings() {
  const { assignments, sessions, clear } = useData();

  return (
    <Page>
      <Header
        title="Settings"
        sub="Application information and data controls"
      />

      <Card>
        <Text
          style={{
            fontWeight: '900',
            fontSize: 18,
            color: C.text,
          }}
        >
          Smart Study Planner
        </Text>

        <Text style={{ color: C.muted }}>
          CS624 mobile application project · Version 1.0.0
        </Text>

        <Text style={{ color: C.muted }}>
          Your data is stored locally on this iPhone using
          AsyncStorage. It is not cloud-synchronized.
        </Text>
      </Card>

      <Card>
        <Text style={{ fontWeight: '900', color: C.text }}>
          Saved data
        </Text>

        <Text style={{ color: C.muted }}>
          Assignments: {assignments.length}
        </Text>

        <Text style={{ color: C.muted }}>
          Study sessions: {sessions.length}
        </Text>

        <Btn
          title="Clear all local data"
          kind="danger"
          onPress={clear}
        />
      </Card>
    </Page>
  );
}

// --------------------------------------------------
// DATE VALIDATION
// --------------------------------------------------

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);

  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// --------------------------------------------------
// BOTTOM TAB NAVIGATION
// --------------------------------------------------

function MainTabs() {
  return (
    // This safe-area wrapper fixes the iPhone notch/Dynamic Island issue.
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: C.bg,
      }}
    >
      <Tabs.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: C.primary,
          tabBarInactiveTintColor: C.muted,
          tabBarStyle: {
            height: 62,
            paddingBottom: 7,
            paddingTop: 6,
            backgroundColor: 'white',
            borderTopColor: C.line,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      >
        <Tabs.Screen
          name="Home"
          component={Dashboard}
        />

        <Tabs.Screen
          name="Tasks"
          component={Assignments}
        />

        <Tabs.Screen
          name="Planner"
          component={Planner}
        />

        <Tabs.Screen
          name="Progress"
          component={Progress}
        />

        <Tabs.Screen
          name="Settings"
          component={Settings}
        />
      </Tabs.Navigator>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// ROOT APP
// --------------------------------------------------

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="dark" />

          <Stack.Navigator
            screenOptions={{
              headerTitleStyle: {
                fontWeight: '800',
              },
              headerShadowVisible: false,
              headerStyle: {
                backgroundColor: C.bg,
              },
              contentStyle: {
                backgroundColor: C.bg,
              },
            }}
          >
            <Stack.Screen
              name="Main"
              component={MainTabs}
              options={{
                headerShown: false,
              }}
            />

            <Stack.Screen
              name="AssignmentForm"
              component={AssignmentForm}
              options={{
                title: 'Assignment',
                presentation: 'modal',
              }}
            />

            <Stack.Screen
              name="SessionForm"
              component={SessionForm}
              options={{
                title: 'Study session',
                presentation: 'modal',
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
