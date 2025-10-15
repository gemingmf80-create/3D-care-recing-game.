import React, { useState } from 'react';
import { View, Button, Text } from 'react-native';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import RNFS from 'react-native-fs';
import { v4 as uuidv4 } from 'uuid';
import { upsertNote } from '../services/localDb';
import axios from 'axios';

const audioRecorderPlayer = new AudioRecorderPlayer();

export default function VoiceRecorder({ onSaved }) {
  const [recording, setRecording] = useState(false);
  const [path, setPath] = useState('');

  const start = async () => {
    const id = uuidv4();
    const p = `${RNFS.DocumentDirectoryPath}/${id}.mp4`;
    setPath(p);
    await audioRecorderPlayer.startRecorder(p);
    setRecording(true);
  };

  const stop = async () => {
    const res = await audioRecorderPlayer.stopRecorder();
    audioRecorderPlayer.removeRecordBackListener();
    setRecording(false);
    // create note with attachment
    const nid = await upsertNote({ title:'Voice note', body:'', attachments:[{ path: res }], updated_at: Date.now(), _created: true });
    if (onSaved) onSaved(nid);
  };

  return (
    <View style={{ marginTop:12 }}>
      <Button title={recording ? 'Stop' : 'Record'} onPress={recording ? stop : start} color="#2979FF" />
      {path ? <Text>{path}</Text> : null}
    </View>
  );
}
