import { useEffect, useState } from "react";
import { Alert, Button, Card, Descriptions, Form, Input, InputNumber, Tag } from "antd";
import { PlusOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";
import { PageHeader } from "../../components/GeneralComponents";
import { policyService } from "../../services/policyService";

const formatWaitDays = (value) =>
  value === undefined || value === null || value === ""
    ? "No definido"
    : `${value} días`;

export default function PoliciesPage() {
  const role = useSelector((state) => state.auth.user?.role);
  const [form] = Form.useForm();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const canCreateVersion = role === "analista_riesgo";

  useEffect(() => {
    policyService
      .getActive()
      .then(setPolicy)
      .catch(() => setError("No fue posible cargar la política vigente."))
      .finally(() => setLoading(false));
  }, []);

  const createVersion = async (values) => {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const nextPolicy = await policyService.createVersion({
        version: values.version,
        minimumDelinquencyWaitDays: values.minimumDelinquencyWaitDays,
      });
      setPolicy(nextPolicy);
      setSaved(true);
      form.resetFields();
    } catch {
      setError("No fue posible crear la versión de política.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="internal-page">
      <PageHeader
        eyebrow="Configuración"
        title="Políticas de crédito"
        description="Las reglas se gestionan como datos versionados y se muestran en la evaluación de riesgo."
      />

      {error && <Alert type="error" showIcon message={error} />}
      {saved && (
        <Alert
          type="success"
          showIcon
          closable
          message="Versión creada en modo demostración."
          description="El período configurado ya se muestra en el resumen de la política vigente."
          style={{ marginBottom: 18 }}
        />
      )}

      <Card className="detail-card" loading={loading}>
        <div className="card-heading">
          <div>
            <span className="eyebrow">Política vigente</span>
            <h2>{policy?.name || "Política de microcrédito general"}</h2>
          </div>
          <Tag color="green">Activa</Tag>
        </div>
        <Descriptions
          column={{ xs: 1, sm: 2, md: 4 }}
          items={[
            { key: "version", label: "Versión", children: policy?.version || "—" },
            { key: "age", label: "Edad mínima", children: `${policy?.ageMinimum || 18} años` },
            {
              key: "wait",
              label: "Período de espera por mora",
              children: formatWaitDays(policy?.minimumDelinquencyWaitDays),
            },
            { key: "status", label: "Estado", children: "Vigente" },
          ]}
        />
      </Card>

      {canCreateVersion && (
        <Card className="detail-card" title="Crear una versión de política">
          <p className="muted-text">
            El período de espera es opcional. Cuando se diligencia, debe ser un número entero de días igual o mayor que cero.
          </p>
          <Form form={form} layout="vertical" onFinish={createVersion}>
            <Form.Item
              name="version"
              label="Identificador de la versión"
              rules={[{ required: true, message: "Escribe el identificador de la versión" }]}
            >
              <Input placeholder="Ej. 2026.12" />
            </Form.Item>
            <Form.Item
              name="minimumDelinquencyWaitDays"
              label="Período mínimo de espera por mora (días)"
              extra="Opcional. Déjalo vacío si la política no define este criterio."
              rules={[
                {
                  validator: (_, value) =>
                    value === undefined || value === null || value === "" || Number.isInteger(value) && value >= 0
                      ? Promise.resolve()
                      : Promise.reject(new Error("Usa un número entero no negativo.")),
                },
              ]}
            >
              <InputNumber min={0} precision={0} step={1} style={{ width: "100%" }} placeholder="No definido" />
            </Form.Item>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />} loading={saving}>
              Crear versión
            </Button>
          </Form>
        </Card>
      )}

      {!canCreateVersion && (
        <Card className="detail-card">
          <p className="policy-note">
            <SafetyCertificateOutlined /> El resumen es de consulta. La creación de versiones está disponible para el analista de riesgo.
          </p>
        </Card>
      )}
    </div>
  );
}
