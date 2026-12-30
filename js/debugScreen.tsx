import React, { useState } from 'react';
import { View } from 'react-native';
import DataManager from './dataManager';
import AppState from './appState';
import { Button } from './ui/buttons';
import Dialog, { DialogActions } from './ui/dialog';
import { listStyles, Row, RowGroup } from './ui/rows';

const DebugScreen = () => {
    const [isErasing, setIsErasing] = useState(false);
    const close = () => setIsErasing(false);

    function eraseAll() {
        DataManager.clearAll();
        close();
    }

    return (
        <View style={listStyles.page}>
            <RowGroup>
                <Row icon="replay" text="Reset intro" onPress={() => AppState.resetIntro()} />
                <Row icon="trash" text="Erase all data" danger={true} onPress={() => setIsErasing(true)} />
            </RowGroup>
            {isErasing && (
                <Dialog icon="trash" danger={true} title="Erase all data?" message="This can't be undone." onClose={close}>
                    <DialogActions>
                        <Button text="Cancel" kind="quiet" onPress={close} />
                        <Button text="Erase" kind="danger" onPress={eraseAll} />
                    </DialogActions>
                </Dialog>
            )}
        </View>
    )
}

export default DebugScreen;
