import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  getDocs,
  getDoc,
  deleteDoc,
  writeBatch,
  setDoc,
  increment,
  runTransaction
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Unit, Movement, Driver, Route } from '../types';

export const subscribeToUnits = (callback: (units: Unit[]) => void) => {
  return onSnapshot(query(collection(db, 'units'), orderBy('number', 'asc')), (snapshot) => {
    const units = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Unit));
    callback(units);
  }, (error) => handleFirestoreError(error, OperationType.GET, 'units'));
};

export const subscribeToMovements = (callback: (movements: Movement[]) => void) => {
  return onSnapshot(query(collection(db, 'movements'), orderBy('exitTime', 'desc')), (snapshot) => {
    const movements = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Movement));
    callback(movements);
  }, (error) => handleFirestoreError(error, OperationType.GET, 'movements'));
};

export const subscribeToDrivers = (callback: (drivers: Driver[]) => void) => {
  return onSnapshot(query(collection(db, 'drivers'), orderBy('name', 'asc')), (snapshot) => {
    const drivers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Driver));
    callback(drivers);
  }, (error) => handleFirestoreError(error, OperationType.GET, 'drivers'));
};

export const subscribeToRoutes = (callback: (routes: Route[]) => void) => {
  return onSnapshot(query(collection(db, 'routes'), orderBy('name', 'asc')), (snapshot) => {
    const routes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Route));
    callback(routes);
  }, (error) => handleFirestoreError(error, OperationType.GET, 'routes'));
};

export const startLoading = async (data: any) => {
  try {
    const { startAsLoading, ...movementData } = data;
    const batch = writeBatch(db);
    const movementRef = doc(collection(db, 'movements'));
    
    const newMovement = {
      ...movementData,
      jvOut: 0,
      jnOut: 0,
      exitTime: new Date().toISOString(),
      status: 'Loading',
      jvIn: 0,
      jnIn: 0
    };

    // 1. Create movement
    batch.set(movementRef, newMovement);

    // 2. Update unit
    const unitRef = doc(db, 'units', data.unitId);
    batch.update(unitRef, {
      status: 'Loading',
      lastDriverId: data.driverId,
      lastRouteId: data.routeId,
      currentMovementId: movementRef.id,
      jvPending: 0,
      jnPending: 0,
      updatedAt: serverTimestamp()
    });

    await batch.commit();
    return { success: true, movementId: movementRef.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'start loading');
  }
};

export const addJabasToMovement = async (movementId: string, unitId: string, jv: number, jn: number) => {
  try {
    const batch = writeBatch(db);
    
    batch.update(doc(db, 'movements', movementId), {
      jvOut: increment(jv),
      jnOut: increment(jn),
    });

    batch.update(doc(db, 'units', unitId), {
      jvPending: increment(jv),
      jnPending: increment(jn),
      updatedAt: serverTimestamp()
    });

    await batch.commit();
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'add jabas');
  }
};

export const dispatchMovement = async (movementId: string, unitId: string) => {
  try {
    const batch = writeBatch(db);
    
    batch.update(doc(db, 'movements', movementId), {
      status: 'Active',
      exitTime: new Date().toISOString() // Update exit time to actual departure
    });

    batch.update(doc(db, 'units', unitId), {
      status: 'In Route',
      updatedAt: serverTimestamp()
    });

    await batch.commit();
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'dispatch movement');
  }
};

export const registerExit = async (data: Omit<Movement, 'id' | 'status' | 'exitTime'>, units: Unit[], movements: Movement[]) => {
  try {
    const batch = writeBatch(db);
    const movementRef = doc(collection(db, 'movements'));
    
    const newMovement = {
      ...data,
      exitTime: new Date().toISOString(),
      status: 'Active',
      jvIn: 0,
      jnIn: 0
    };

    // 1. Create movement
    batch.set(movementRef, newMovement);

    // 2. Update current unit
    const unitRef = doc(db, 'units', data.unitId);
    batch.update(unitRef, {
      status: 'In Route',
      lastDriverId: data.driverId,
      lastRouteId: data.routeId,
      currentMovementId: movementRef.id,
      jvPending: data.jvOut,
      jnPending: data.jnOut,
      updatedAt: serverTimestamp()
    });

    // 3. Handle Pantano logic
    const previousMovement = movements.find(m => m.driverId === data.driverId && m.status === 'Active');
    if (previousMovement) {
      batch.update(doc(db, 'movements', previousMovement.id), { status: 'Pantano' });
      batch.update(doc(db, 'units', previousMovement.unitId), { status: 'In Pantano', updatedAt: serverTimestamp() });
    }

    await batch.commit();
    return { success: true, wasPantano: !!previousMovement };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'movements/units');
  }
};

export const registerEntry = async (movementId: string, unitId: string, data: { jvIn: number, jnIn: number, notes?: string }, originalJvOut: number, originalJnOut: number) => {
  try {
    const batch = writeBatch(db);
    const jvPending = originalJvOut - data.jvIn;
    const jnPending = originalJnOut - data.jnIn;

    batch.update(doc(db, 'movements', movementId), {
      jvIn: data.jvIn,
      jnIn: data.jnIn,
      notes: data.notes || '',
      entryTime: new Date().toISOString(),
      status: 'Completed'
    });

    batch.update(doc(db, 'units', unitId), {
      status: 'Available',
      currentMovementId: null,
      jvPending: jvPending > 0 ? jvPending : 0,
      jnPending: jnPending > 0 ? jnPending : 0,
      updatedAt: serverTimestamp()
    });

    await batch.commit();
    return { success: true, jvPending, jnPending };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'movements/units');
  }
};

export const transferCargo = async (
  sourceMovement: Movement,
  destUnitId: string,
  data: { jv: number, jn: number, notes: string }
) => {
  try {
    return await runTransaction(db, async (transaction) => {
      const sourceMovRef = doc(db, 'movements', sourceMovement.id);
      const sourceUnitRef = doc(db, 'units', sourceMovement.unitId);
      const destUnitRef = doc(db, 'units', destUnitId);

      const destUnitSnap = await transaction.get(destUnitRef);
      if (!destUnitSnap.exists()) throw new Error("Destination unit not found");
      const destUnit = destUnitSnap.data() as Unit;

      // 1. Update source: subtract jabas
      transaction.update(sourceMovRef, {
        jvOut: increment(-data.jv),
        jnOut: increment(-data.jn),
        notes: `Traspaso a U-${destUnit.number}: -${data.jv}V -${data.jn}N. ${data.notes}`
      });

      transaction.update(sourceUnitRef, {
        jvPending: increment(-data.jv),
        jnPending: increment(-data.jn),
        updatedAt: serverTimestamp()
      });

      if (destUnit.currentMovementId && destUnit.status === 'In Pantano') {
        // 2a. Update existing destination movement
        transaction.update(doc(db, 'movements', destUnit.currentMovementId), {
          jvOut: increment(data.jv),
          jnOut: increment(data.jn),
          notes: `Recibido por traspaso acumulativo de U-${sourceMovement.unitId}: +${data.jv}V +${data.jn}N. ${data.notes}`
        });

        // 3a. Update destination unit totals
        transaction.update(destUnitRef, {
          jvPending: increment(data.jv),
          jnPending: increment(data.jn),
          updatedAt: serverTimestamp()
        });
      } else {
        // 2b. Create new movement for destination
        const newMovementId = doc(collection(db, 'movements')).id;
        const folio = `BT-${destUnit.number}`;
        
        transaction.set(doc(db, 'movements', newMovementId), {
          unitId: destUnitId,
          driverId: sourceMovement.driverId,
          routeId: sourceMovement.routeId,
          jvOut: data.jv,
          jnOut: data.jn,
          jvIn: 0,
          jnIn: 0,
          exitTime: new Date().toISOString(),
          status: 'Pantano',
          folio,
          notes: `Recibido por traspaso de U-${sourceMovement.unitId}: +${data.jv}V +${data.jn}N. ${data.notes}`
        });

        // 3b. Update destination unit status to Pantano
        transaction.update(destUnitRef, {
          status: 'In Pantano',
          currentMovementId: newMovementId,
          lastDriverId: sourceMovement.driverId,
          lastRouteId: sourceMovement.routeId,
          jvPending: increment(data.jv),
          jnPending: increment(data.jn),
          updatedAt: serverTimestamp()
        });
      }
      return { success: true };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'transfer cargo');
  }
};

export const updateUnit = async (unitId: string, data: Partial<Unit>) => {
  try {
    await updateDoc(doc(db, 'units', unitId), {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `units/${unitId}`);
  }
};

export const checkIsAdmin = async (uid: string) => {
  try {
    const adminDoc = await getDoc(doc(db, 'admins', uid));
    return adminDoc.exists();
  } catch (error) {
    // Silently fail, user is just not an admin
    return false;
  }
};

export const registerAsAdmin = async (uid: string, email: string) => {
  try {
    await setDoc(doc(db, 'admins', uid), {
      email,
      role: 'SuperAdmin',
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${uid}`);
  }
};

export const updateMovementRecord = async (movementId: string, updatedData: Partial<Movement>, oldMovement: Movement) => {
  try {
    const batch = writeBatch(db);
    const movementRef = doc(db, 'movements', movementId);
    
    // Update the movement
    batch.update(movementRef, updatedData);

    // If jvOut/jnOut changed and movement is NOT completed, update unit pending counts
    const jvDiff = (updatedData.jvOut ?? oldMovement.jvOut) - oldMovement.jvOut;
    const jnDiff = (updatedData.jnOut ?? oldMovement.jnOut) - oldMovement.jnOut;

    if ((jvDiff !== 0 || jnDiff !== 0) && oldMovement.status !== 'Completed') {
      const unitRef = doc(db, 'units', oldMovement.unitId);
      batch.update(unitRef, {
        jvPending: increment(jvDiff),
        jnPending: increment(jnDiff),
        updatedAt: serverTimestamp()
      });
    }

    // If driverId changed, update unit's last driver
    if (updatedData.driverId && updatedData.driverId !== oldMovement.driverId) {
      const unitRef = doc(db, 'units', oldMovement.unitId);
      batch.update(unitRef, {
        lastDriverId: updatedData.driverId,
        updatedAt: serverTimestamp()
      });
    }

    await batch.commit();
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `movements/${movementId}`);
  }
};

// Generic CRUD
export const createEntity = async (col: string, data: any) => {
  try {
    return await addDoc(collection(db, col), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, col);
  }
};
export const updateEntity = async (col: string, id: string, data: any) => {
  try {
    return await updateDoc(doc(db, col, id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${col}/${id}`);
  }
};
export const deleteEntity = async (col: string, id: string) => {
  try {
    return await deleteDoc(doc(db, col, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${col}/${id}`);
  }
};

export const clearSystemData = async () => {
  try {
    const batch = writeBatch(db);

    // 1. Get all movements to delete
    const movementsSnap = await getDocs(collection(db, 'movements'));
    movementsSnap.docs.forEach((d) => {
      batch.delete(d.ref);
    });

    // 2. Reset all units
    const unitsSnap = await getDocs(collection(db, 'units'));
    unitsSnap.docs.forEach((d) => {
      batch.update(d.ref, {
        status: 'Available',
        jvPending: 0,
        jnPending: 0,
        currentMovementId: null,
        updatedAt: serverTimestamp()
      });
    });

    await batch.commit();
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'clear system data');
  }
};

// Seed function for initial run
export const seedInitialData = async () => {
    const driversRef = collection(db, 'drivers');
    const unitsRef = collection(db, 'units');
    const routesRef = collection(db, 'routes');

    const driversSnap = await getDocs(driversRef);
    if (driversSnap.empty) {
        await addDoc(driversRef, { name: 'Juan Pérez', isActive: true });
        await addDoc(driversRef, { name: 'Maria Garcia', isActive: true });
    }

    const unitsSnap = await getDocs(unitsRef);
    if (unitsSnap.empty) {
        await addDoc(unitsRef, { number: '101', status: 'Available', jvPending: 0, jnPending: 0, updatedAt: new Date().toISOString() });
        await addDoc(unitsRef, { number: '102', status: 'Available', jvPending: 0, jnPending: 0, updatedAt: new Date().toISOString() });
    }

    const routesSnap = await getDocs(routesRef);
    if (routesSnap.empty) {
        await addDoc(routesRef, { name: 'Ruta Norte', description: 'Delegación norte' });
        await addDoc(routesRef, { name: 'Ruta Sur', description: 'Zona industrial' });
    }
}
