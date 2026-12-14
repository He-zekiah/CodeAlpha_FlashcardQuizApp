import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Modal, StyleSheet, Alert, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'flashcards_v1';
const SEED = [
  { id: '1', q: 'What is the capital of Nigeria?', a: 'Abuja' },
  { id: '2', q: 'What does HTML stand for?', a: 'HyperText Markup Language' },
  { id: '3', q: 'What is 12 x 12?', a: '144' },
];

export default function App() {
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null); // card being edited, or null for new
  const [q, setQ] = useState('');
  const [a, setA] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => setCards(v ? JSON.parse(v) : SEED)).catch(() => setCards(SEED));
  }, []);

  const save = (next) => {
    setCards(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  const card = cards[index];
  const go = (d) => { setShowAnswer(false); setIndex((i) => Math.min(Math.max(i + d, 0), cards.length - 1)); };

  const openForm = (c) => { setEditing(c); setQ(c ? c.q : ''); setA(c ? c.a : ''); setModal(true); };

  const submit = () => {
    if (!q.trim() || !a.trim()) return Alert.alert('Missing info', 'Enter both a question and an answer.');
    if (editing) {
      save(cards.map((c) => (c.id === editing.id ? { ...c, q: q.trim(), a: a.trim() } : c)));
    } else {
      save([...cards, { id: Date.now().toString(), q: q.trim(), a: a.trim() }]);
      setIndex(cards.length);
    }
    setShowAnswer(false);
    setModal(false);
  };

  const remove = () =>
    Alert.alert('Delete card?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
          save(cards.filter((c) => c.id !== card.id));
          setIndex((i) => Math.max(0, Math.min(i, cards.length - 2)));
          setShowAnswer(false);
      } },
    ]);

  return (
    <SafeAreaView style={s.screen}>
      <StatusBar style="dark" />
      <Text style={s.title}>Flashcard Quiz</Text>

      {card ? (
        <>
          <Text style={s.counter}>Card {index + 1} of {cards.length}</Text>
          <View style={s.card}>
            <Text style={s.label}>{showAnswer ? 'ANSWER' : 'QUESTION'}</Text>
            <Text style={s.cardText}>{showAnswer ? card.a : card.q}</Text>
          </View>

          <TouchableOpacity style={s.primary} onPress={() => setShowAnswer((v) => !v)}>
            <Text style={s.primaryText}>{showAnswer ? 'Hide Answer' : 'Show Answer'}</Text>
          </TouchableOpacity>

          <View style={s.row}>
            <TouchableOpacity style={[s.nav, index === 0 && s.disabled]} disabled={index === 0} onPress={() => go(-1)}>
              <Text style={s.navText}>← Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.nav, index === cards.length - 1 && s.disabled]} disabled={index === cards.length - 1} onPress={() => go(1)}>
              <Text style={s.navText}>Next →</Text>
            </TouchableOpacity>
          </View>

          <View style={s.row}>
            <TouchableOpacity onPress={() => openForm(card)}><Text style={s.link}>Edit</Text></TouchableOpacity>
            <TouchableOpacity onPress={remove}><Text style={[s.link, { color: '#d64545' }]}>Delete</Text></TouchableOpacity>
          </View>
        </>
      ) : (
        <Text style={s.empty}>No flashcards yet. Tap "Add Card" to create one.</Text>
      )}

      <TouchableOpacity style={s.add} onPress={() => openForm(null)}>
        <Text style={s.addText}>+ Add Card</Text>
      </TouchableOpacity>

      <Modal visible={modal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.overlay}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>{editing ? 'Edit Card' : 'New Card'}</Text>
            <TextInput style={s.input} placeholder="Question" value={q} onChangeText={setQ} multiline />
            <TextInput style={s.input} placeholder="Answer" value={a} onChangeText={setA} multiline />
            <View style={s.row}>
              <TouchableOpacity onPress={() => setModal(false)}><Text style={s.link}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={submit}><Text style={s.primaryText}>Save</Text></TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb', padding: 20, paddingTop: 50 },
  title: { fontSize: 26, fontWeight: '700', textAlign: 'center', color: '#1f2a44' },
  counter: { textAlign: 'center', color: '#6b7794', marginVertical: 12 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 24, minHeight: 220, justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  label: { fontSize: 12, letterSpacing: 1.5, color: '#4f6bed', marginBottom: 12, fontWeight: '700' },
  cardText: { fontSize: 22, color: '#1f2a44', lineHeight: 30 },
  primary: { backgroundColor: '#4f6bed', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 18 },
  primaryText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  nav: { flex: 1, backgroundColor: '#e3e8f7', borderRadius: 12, padding: 12, alignItems: 'center', marginHorizontal: 4 },
  navText: { color: '#1f2a44', fontWeight: '600' },
  disabled: { opacity: 0.4 },
  link: { color: '#4f6bed', fontSize: 16, fontWeight: '600', padding: 8 },
  empty: { textAlign: 'center', color: '#6b7794', marginTop: 80, fontSize: 16 },
  add: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: '#1f2a44', borderRadius: 30, paddingVertical: 14, paddingHorizontal: 28 },
  addText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 22 },
  sheetTitle: { fontSize: 20, fontWeight: '700', marginBottom: 12, color: '#1f2a44' },
  input: { borderWidth: 1, borderColor: '#d5dbea', borderRadius: 10, padding: 12, marginBottom: 12, fontSize: 16, minHeight: 50 },
  saveBtn: { backgroundColor: '#4f6bed', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 28 },
});
