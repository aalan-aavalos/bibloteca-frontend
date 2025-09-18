/* eslint-disable @typescript-eslint/no-explicit-any */
// PrestamosPage.tsx
import { useEffect, useState } from "react";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  AssignmentReturn as ReturnIcon,
} from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";

const apiUrl = import.meta.env.VITE_API_URL;

interface Prestamo {
  id: string;
  usuarioNombre: string;
  materialTitulo: string;
  materialTipo: string;
  fechaPrestamo: string;
  fechaDevolucionEsperada: string;
  estado: string;
}

interface Material {
  _id: string;
  titulo: string;
}

interface Usuario {
  _id: string;
  nombre: string;
}

export default function PrestamosPage() {
  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [openPrestamo, setOpenPrestamo] = useState(false);
  const [openDevolucion, setOpenDevolucion] = useState(false);
  const [selectedPrestamoId, setSelectedPrestamoId] = useState<string | null>(
    null
  );

  const { control, handleSubmit, reset } = useForm();
  const {
    control: controlDevolucion,
    handleSubmit: handleSubmitDevolucion,
    reset: resetDevolucion,
  } = useForm();

  const fetchPrestamos = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/prestamos`);
      const data = await res.json();
      setPrestamos(
        data.map((p: any) => ({
          id: p.id,
          usuarioNombre: p.usuarioNombre,
          materialTitulo: p.materialTitulo,
          materialTipo: p.materialTipo,
          fechaPrestamo: p.fechaPrestamo,
          fechaDevolucionEsperada: p.fechaDevolucionEsperada,
          estado: p.estado,
        }))
      );
    } catch (error) {
      console.error("Error fetching prestamos:", error);
    }
  };

  const fetchMateriales = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/materiales`);
      const data = await res.json();
      setMateriales(data);
    } catch (error) {
      console.error("Error fetching materiales:", error);
    }
  };

  const fetchUsuarios = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/usuarios`);
      const data = await res.json();
      setUsuarios(data);
    } catch (error) {
      console.error("Error fetching usuarios:", error);
    }
  };

  useEffect(() => {
    fetchPrestamos();
    fetchMateriales();
    fetchUsuarios();
  }, []);

  const onSubmitPrestamo = async (data: any) => {
    try {
      await fetch(`${apiUrl}/api/prestamos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setOpenPrestamo(false);
      reset();
      fetchPrestamos();
    } catch (error) {
      console.error("Error creating prestamo:", error);
    }
  };

  const onSubmitDevolucion = async (data: any) => {
    if (!selectedPrestamoId) return;
    try {
      await fetch(`${apiUrl}/api/prestamos/devolucion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prestamoId: selectedPrestamoId,
          observaciones: data.observaciones,
        }),
      });
      setOpenDevolucion(false);
      resetDevolucion();
      fetchPrestamos();
    } catch (error) {
      console.error("Error registering devolucion:", error);
    }
  };

  const columns: GridColDef[] = [
    { field: "usuarioNombre", headerName: "Usuario", flex: 1 },
    { field: "materialTitulo", headerName: "Material", flex: 1 },
    { field: "materialTipo", headerName: "Tipo", flex: 1 },
    { field: "fechaPrestamo", headerName: "Fecha Préstamo", flex: 1 },
    { field: "fechaDevolucionEsperada", headerName: "Fecha Esperada", flex: 1 },
    { field: "estado", headerName: "Estado", flex: 1 },
    {
      field: "actions",
      headerName: "Acciones",
      flex: 1,
      renderCell: (params) => (
        <Button
          variant="contained"
          size="small"
          onClick={() => {
            setSelectedPrestamoId(params.row.id);
            setOpenDevolucion(true);
          }}
          startIcon={<ReturnIcon />}
        >
          Devolver
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 10,
        }}
      >
        <IconButton color="primary" onClick={() => setOpenPrestamo(true)}>
          <AddIcon />
        </IconButton>
      </div>

      <DataGrid
        rows={prestamos}
        columns={columns}
        showToolbar
        pageSizeOptions={[5, 10, 20]}
      />

      {/* Modal Nuevo Préstamo */}
      <Dialog
        open={openPrestamo}
        onClose={() => setOpenPrestamo(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Nuevo Préstamo</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit(onSubmitPrestamo)}>
            <Controller
              name="usuarioId"
              control={control}
              defaultValue=""
              render={({ field }) => (
                <TextField
                  select
                  label="Usuario"
                  fullWidth
                  margin="normal"
                  {...field}
                  required
                >
                  {usuarios.map((usuario) => (
                    <MenuItem key={usuario._id} value={usuario._id}>
                      {usuario.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="materialId"
              control={control}
              defaultValue=""
              render={({ field }) => (
                <TextField
                  select
                  label="Material"
                  fullWidth
                  margin="normal"
                  {...field}
                  required
                >
                  {materiales.map((material) => (
                    <MenuItem key={material._id} value={material._id}>
                      {material.titulo}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <DialogActions>
              <Button onClick={() => setOpenPrestamo(false)}>Cancelar</Button>
              <Button type="submit" variant="contained">
                Guardar
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Devolución */}
      <Dialog
        open={openDevolucion}
        onClose={() => setOpenDevolucion(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Registrar Devolución</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmitDevolucion(onSubmitDevolucion)}>
            <Controller
              name="observaciones"
              control={controlDevolucion}
              defaultValue=""
              render={({ field }) => (
                <TextField
                  label="Observaciones"
                  fullWidth
                  margin="normal"
                  multiline
                  rows={4}
                  {...field}
                />
              )}
            />
            <DialogActions>
              <Button onClick={() => setOpenDevolucion(false)}>Cancelar</Button>
              <Button type="submit" variant="contained">
                Registrar
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
