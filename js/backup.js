import DataManager from './dataManager.tsx';
import Theme from './theme';
import { TextInput, Text, Pressable, Modal, View, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import React, {useState} from "react";
import Share from 'react-native-share';
import { DocumentDirectoryPath, writeFile } from '@dr.pogodin/react-native-fs';
import { jsonToCSV } from 'react-native-csv'

class Backup {
    constructor() {
      const that = this;
      this.backup = function() {
        onShareBackup();
      }

      // const saveFile = async () => {
      //   const path = `${DocumentDirectoryPath}/${Date.now()}.txt`;
      
      //   try {
      //     await writeFile(path, "hello", 'utf8');
      //     Alert.alert('File saved', null, [{ text: 'OK' }]);
      //     const filesArr = await readDir(DocumentDirectoryPath);
      //     console.log(filesArr.length);
      //   } catch (e) {
      //     console.log('error', e);
      //   }
      // };

      this.shareTextAsFile = function(aFileName, message) {
          var path = DocumentDirectoryPath + '/' + aFileName;
          
          // write the file
          writeFile(path, message, 'utf8')
            .then((success) => {
              console.log('FILE WRITTEN!');

              Share.open({
                url:"file://" + path,
                title: 'Backup Data'
                
              }).then((result) => {

              }).catch((error) => {
                // throw error;
              })

            })
            .catch((error) => {
              throw error;
            });
      }
      

      const onShareBackup = () => {
        DataManager.getAllDataStrorageAsString().then((text) => that.shareTextAsFile('backup.json', text));
      };

      const onShareCSV = () => {
        const obj = DataManager.getQuestionsDataLinear();
        const objStr = JSON.stringify(obj);
        const text = jsonToCSV(objStr);
        this.shareTextAsFile('data.csv', text);
      };

      this.backupView = function() {
        return (
          <SafeAreaView>
            <View style={styles.inputContainer}>
                <Text style={styles.backupScreenText}>Export backup:</Text>
                <Button style={styles.confirmButton} icon="backup-restore" mode="contained" textColor={Theme.ink} labelStyle={styles.confirmButtonText} onPress={onShareBackup}>
                  BACKUP 
                </Button>
                <Text style={styles.backupScreenText}>Export for external use:</Text>
                <Button style={styles.confirmButton} icon="share" mode="contained" textColor={Theme.ink} labelStyle={styles.confirmButtonText} onPress={onShareCSV}>
                  SAVE IN .CSV
                </Button>
            </View>
          </SafeAreaView>
        );
      }

      this.restoreView = function() {
        const [objectToStore, setObjectToStore] = useState(null);
        const [modalVisible, setModalVisible] = useState(false);

        const textChanged = function(text) {
          if(text.length) {
            const lObject = isObject(text);
            if(!lObject) {
              return;
            }
            setObjectToStore(lObject);
          }
        }
  
        function isObject(text) {
  
          try {
          const obj = JSON.parse(text);
          if(obj.length) {
            return obj;
          }
          else {
            return null;
          }
          }
          catch (error) {
            Alert.alert("not the right format.");
            return null;
          }
 
        }

        function doubleCheckPopUp() {
          setModalVisible(true);
        }

        function restore() {
          DataManager.restore(objectToStore);
          setModalVisible(false);
        }

        function getModal() {
          if(!modalVisible) {
            return null;
          }

          let dayCount = 0;
          let questionCount = 0;
          for(let i in objectToStore) {
            const data = objectToStore[i];
            if(data[0].includes("@DataDay:") ) {
              dayCount++;
            }
            else if(data[0].includes("@questions")) {
              const questions = JSON.parse(data[1]);
              if(questions)
                if(questions.length)
                  questionCount = questions.length;
            }
          }

          return(
          <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
              setModalVisible(false);
          }}
          >
          <View style={styles.centeredView}>
              <View style={styles.modalView}>
                  <Text style={[styles.modalText, {fontSize:18}]}>Are you sure you want to load this state?</Text>
                  <Text style={[styles.modalText, {color:Theme.danger, marginBottom:20, fontSize:16,}]}>All your current data will be replaced and lost.</Text>
                  <Text style={[styles.modalText, {marginBottom:20}]}>The new data contains answers for <Text style={{color:Theme.mauve}}>{questionCount}</Text> questions, during  <Text style={{color:Theme.mauve}}>{dayCount}</Text> days.</Text>
                  <View style={{flexDirection: "row"}}>
                      <Pressable
                      style={[styles.button, styles.buttonClose, {backgroundColor:Theme.danger, borderColor:Theme.danger}]}
                      onPress={restore}
                      >
                      <Text style={{color:"white", fontFamily:Theme.font}}>RESTORE</Text>
                      </Pressable>
                      <Pressable
                      style={[styles.button, styles.buttonClose]}
                      onPress={() => {setModalVisible(false);}}
                      >
                      <Text style={{color:Theme.ink, fontFamily:Theme.font}}>CANCEL</Text>
                      </Pressable>
                  </View>
              </View>
          </View>
      </Modal>)
        }

        return (
          <SafeAreaView>
            {getModal()}
            <View style={styles.inputContainer}>
              <TextInput
                  style={[styles.input, {}]}
                  onChangeText={textChanged}
                  onEndEditing={()=>{}}
                  defaultValue={""}
                  placeholder={"Paste your backup text here."}
                  placeholderTextColor={Theme.inkSoft}
                  multiline={true}
              />
                <Button style={styles.confirmButton} disabled={objectToStore == null} icon="backup-restore" mode="contained" textColor={Theme.ink} labelStyle={styles.confirmButtonText} onPress={doubleCheckPopUp}>
                  Restore
                </Button>
            </View>
        </SafeAreaView>
        );
      }
    }


    

};

const styles = StyleSheet.create({
  input: {
    height: "100%",
    width: "100%",
    borderWidth: 1,
    padding: 10,
    textAlignVertical:'top',
    borderWidth:0,
    fontSize:17,
    fontFamily:Theme.font,
    color:Theme.ink
  },

  confirmButton: {
    margin:30,
    backgroundColor:Theme.mint,
  },

  confirmButtonText: {
    fontFamily:Theme.fontBold,
  },

  backupScreenText: {
    marginLeft:20,
    marginTop:20,
    fontSize:18,
    fontFamily:Theme.font,
    color:Theme.ink
  },

  inputContainer: {
      height: "80%",
      margin: 12,
      borderRadius:20,
      backgroundColor:Theme.card,
      shadowColor: Theme.ink,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.23,
      shadowRadius: 2.62,
      elevation: 4,
  },

  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:Theme.mist,
  },
  modalView: {
    margin: 20,
    backgroundColor: Theme.card,
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },

  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    marginHorizontal:5,
    marginHorizontal:30,
    borderWidth:1,
    borderColor:Theme.line,
    backgroundColor:Theme.card
  },

  modalText: {
    color:Theme.ink,
    textAlign: "center",
    fontFamily:Theme.fontBold,
  }
});

export default new Backup();