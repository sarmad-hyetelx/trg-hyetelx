import { ReactComponent as Archive } from 'assets/images/archive.svg';
import { ReactComponent as Edit } from 'assets/images/edit.svg';
import { ReactComponent as Download } from 'assets/images/download_icon.svg'
import { ReactComponent as View } from 'assets/images/view_icon.svg'
import { ReactComponent as Forward } from 'assets/images/forward-solid.svg';
import { ReactComponent as UnArchive } from 'assets/images/unarchive.svg'
import { ReactComponent as FilePlus } from 'assets/images/filePlus.svg'
import { ReactComponent as Refresh } from 'assets/images/refresh-icon.svg'

export function ArchiveIcon() {
  return <Archive />;
}

export function EditIcon() {
  return <Edit />;
}

export function FilePlusIcon() {
  return <FilePlus />
}

export function DownloadIcon() {
  return <Download />;
}

export function ViewIcon() {
  return <View />;
}

export function ForwardIcon() {
  return <Forward className='w-22 h-22' />
}

export function UnArchiveIcon() {
  return <UnArchive />
}

export function RefreshIcon({ className = '' }) {
  return <Refresh className={className} />;
}

