export interface AlertProps {
    type: 'error' | 'success';
    message: string;
    onClose?: () => void;
}
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}