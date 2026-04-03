async function onSubmit(values: any) {
  try {
    console.log("Intentando guardar operador:", values);

    // 1. LIMPIEZA ABSOLUTA: Convertimos todo a texto simple
    // Esto mata el error "n.indexOf is not a function"
    const dataToSave = {
      fullName: String(values.fullName || "").toUpperCase().trim(),
      rut: String(values.rut || "").trim(),
      phone: String(values.phone || "").trim(),
      email: String(values.email || "").toLowerCase().trim(),
      status: typeof values.status === 'object' ? values.status.value : String(values.status || 'Disponible'),
      claseLicencia: typeof values.claseLicencia === 'object' ? values.claseLicencia.value : String(values.claseLicencia || 'A2'),
      nationality: String(values.nationality || 'CHILENA'),
      sex: String(values.sex || 'Masculino'),
      birthDate: values.birthDate || null
    };

    if (driver?.id) {
      // 2. LLAMADA AL WRAPPER SEGURO
      console.log("Actualizando ID:", driver.id);
      await safeUpdateDoc('drivers', driver.id, dataToSave);
      
      toast({ 
        title: '✅ OPERACIÓN EXITOSA', 
        description: 'El operador ha sido actualizado en la nube.' 
      });
    } else {
      await safeAddDoc('drivers', dataToSave);
      toast({ title: '✅ CONDUCTOR REGISTRADO' });
    }
    
    // Forzamos un pequeño delay para que Firestore procese antes de redirigir
    setTimeout(() => {
      router.push('/drivers');
      router.refresh();
    }, 500);

  } catch (error: any) {
    // ESTO HARÁ QUE EL ERROR SALGA SÍ O SÍ EN EL BOTÓN ROJO
    console.error("ERROR DETECTADO:", error);
    toast({ 
      variant: 'destructive', 
      title: 'FALLO CRÍTICO DE ESCRITURA', 
      description: error.message || "Error desconocido de conexión"
    });
  }
}